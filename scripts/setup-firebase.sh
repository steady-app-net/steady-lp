#!/usr/bin/env bash
# LP とアプリのお試し版を、GitHub から Firebase Hosting に置けるように、Google の側を一度だけ用意する。
# Firebase のプロジェクトを作ったあと、作ったアカウントの Cloud Shell（https://shell.cloud.google.com）で流す。
#   bash scripts/setup-firebase.sh                # Firebase のプロジェクトが1つなら、それを使う
#   bash scripts/setup-firebase.sh プロジェクトID
# ここでは何も公開しない。鍵のファイルも作らない。GitHub から公開できるのは、下の2つのリポジトリの main だけ。
# 何度流しても同じ形になる。2回目からは、steady-app.net の用意がどこまで進んだかを見るのにも使える。
set -euo pipefail
cd "$(dirname "$0")/.."
LP=1504400580  # steady-app-net/steady-lp の番号
APP=1504101191 # steady-app-net/steady-mvp の番号

stop() { echo; echo "$1"; exit 1; }
have() { "$@" >/dev/null 2>&1; }
# 作ったばかりのものは、数秒のあいだ見つからないことがある
retry() { for _ in 1 2 3 4 5 6 7 8; do have "$@" && return; sleep "${WAIT:-5}"; done; "$@" >/dev/null; }

P=${1:-$(gcloud projects list --filter labels.firebase=enabled --format 'value(projectId)')}
[ -n "$P" ] || stop "Firebase のプロジェクトが見つかりません。
いま使っているアカウントは $(gcloud config get-value account 2>/dev/null) です。Firebase のプロジェクトを作ったアカウントと同じかを、見てください。
作ってすぐの時は、1分ほど待ってから、もう一度流してください。"
[[ $P != *$'\n'* ]] || stop "Firebase のプロジェクトが2つ以上あります。使うプロジェクトのIDを最後に付けて、もう一度流してください。
$P"
have gcloud projects describe "$P" || stop "「$P」というプロジェクトが開けません。IDの打ち間違いか、別のアカウントで作ったかのどちらかです。
このアカウントで開けるプロジェクトは、次のとおりです。
$(gcloud projects list --format 'value(projectId)')"
export CLOUDSDK_CORE_PROJECT=$P
echo "「$P」を使います。全部で5分ほどかかります。"

echo "1/4 使う機能を有効にしています。"
gcloud services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com cloudresourcemanager.googleapis.com \
  serviceusage.googleapis.com firebase.googleapis.com firebasehosting.googleapis.com firestore.googleapis.com firebaserules.googleapis.com --quiet
# 開いた回数を数える場所。東京に、無料の分だけで作る。書き込みの決まり（firestore.rules）が入るまでは、だれも読み書きできない
have gcloud firestore databases describe --database '(default)' || gcloud firestore databases create --location asia-northeast1 --quiet

echo "2/4 GitHub から入れるようにしています。"
account() { # 名前 説明 役割…
  local a=$1@$P.iam.gserviceaccount.com r
  have gcloud iam service-accounts describe "$a" || gcloud iam service-accounts create "$1" --display-name "$2" --quiet
  for r in "${@:3}"; do retry gcloud projects add-iam-policy-binding "$P" --member "serviceAccount:$a" --role "$r" --condition None --quiet; done
}
account github-publish "GitHub から公開" roles/firebasehosting.admin roles/serviceusage.serviceUsageConsumer roles/serviceusage.apiKeysViewer roles/firebaserules.admin
account github-check "GitHub から状態を見る" roles/firebasehosting.viewer # Firestore を読む役は setup-kanri.sh が別に作る。どの枝からでも使えるこの役には、付けない

POOL=(--location global --workload-identity-pool github)
have gcloud iam workload-identity-pools describe github --location global ||
  gcloud iam workload-identity-pools create github --location global --display-name GitHub --quiet
# main は「main の時だけリポジトリの番号」、any は「どの枝でもリポジトリの番号」
have gcloud iam workload-identity-pools providers describe github "${POOL[@]}" ||
  gcloud iam workload-identity-pools providers create-oidc github "${POOL[@]}" --quiet \
    --issuer-uri https://token.actions.githubusercontent.com \
    --attribute-mapping "google.subject=assertion.sub,attribute.any=assertion.repository_id,attribute.main=assertion.ref == 'refs/heads/main' ? assertion.repository_id : 'none'" \
    --attribute-condition "assertion.repository_id in ['$LP', '$APP']"
G=$(gcloud iam workload-identity-pools describe github --location global --format 'value(name)')
allow() { # 名前 だれに
  retry gcloud iam service-accounts add-iam-policy-binding "$1@$P.iam.gserviceaccount.com" --role roles/iam.workloadIdentityUser \
    --member "principalSet://iam.googleapis.com/$G/attribute.$2" --quiet
}
for r in $LP $APP; do allow github-publish "main/$r"; allow github-check "any/$r"; done

TOKEN=$(gcloud auth print-access-token) GCP_PROVIDER=$G/providers/github node scripts/firebase-hosting.mjs setup "$P"
