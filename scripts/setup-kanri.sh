#!/usr/bin/env bash
# 先行登録の一覧（/kanri/）を、運営の方だけが開けるようにする。Firebase のプロジェクトを作ったアカウントの Cloud Shell で流す。
#   bash scripts/setup-kanri.sh
# 先に、Firebase の管理の画面で「Authentication」の Google のログインを有効にし、https://steady-app.net/kanri/ で一度ログインしておく。
# 1. 登録の人数を数える役を作る。使えるのは、steady-mvp の main だけ。前からある「状態を見る」役からは、登録を読む力を外す
# 2. いまのアカウントの番号（uid）を、一覧を開ける人として足す。そのあとは、ほかの方がログインすると、画面がその方のログインの記録を消す
# 登録した方の答えは、ここでは読まない。何度流しても同じ形になる。
set -euo pipefail
P=${1:-steady-lp} APP=1504101191 # steady-app-net/steady-mvp の番号
export CLOUDSDK_CORE_PROJECT=$P
have() { "$@" >/dev/null 2>&1; }
retry() { for _ in 1 2 3 4 5 6 7 8; do have "$@" && return; sleep "${WAIT:-5}"; done; "$@" >/dev/null; }

echo "1/2 人数を数える役を用意しています。"
COUNT=github-count@$P.iam.gserviceaccount.com CHECK=github-check@$P.iam.gserviceaccount.com
have gcloud iam service-accounts describe "$COUNT" || gcloud iam service-accounts create github-count --display-name "登録の人数を数える" --quiet
retry gcloud projects add-iam-policy-binding "$P" --member "serviceAccount:$COUNT" --role roles/datastore.viewer --condition None --quiet
POOL=$(gcloud iam workload-identity-pools describe github --location global --format 'value(name)')
retry gcloud iam service-accounts add-iam-policy-binding "$COUNT" --role roles/iam.workloadIdentityUser --member "principalSet://iam.googleapis.com/$POOL/attribute.main/$APP" --quiet
have gcloud projects remove-iam-policy-binding "$P" --member "serviceAccount:$CHECK" --role roles/datastore.viewer --condition None --quiet || true
if gcloud projects get-iam-policy "$P" --flatten 'bindings[].members' --filter "bindings.members:$CHECK" --format 'value(bindings.role)' | grep -q datastore; then echo "「状態を見る」役に、まだ登録を読む力が残っています。"; exit 1; fi

echo "2/2 一覧を開ける人を足しています。"
ME=$(gcloud config get-value account 2>/dev/null) H=(-sS -H "Authorization: Bearer $(gcloud auth print-access-token)" -H "x-goog-user-project: $P" -H 'content-type: application/json')
ID=$(curl "${H[@]}" "https://identitytoolkit.googleapis.com/v1/projects/$P/accounts:lookup" -d "{\"email\":[\"$ME\"]}" | python3 -I -c 'import json,sys; u=json.load(sys.stdin).get("users") or [{}]; print(u[0].get("localId",""))')
if [ -z "$ID" ]; then
  echo "いまのアカウントは、まだ一度もログインしていません。https://steady-app.net/kanri/ でログインしてから、もう一度流してください。"; exit 1
fi
for D in "admin/$ID" joincheck/ready; do curl "${H[@]}" --fail -o /dev/null -X PATCH "https://firestore.googleapis.com/v1/projects/$P/databases/(default)/documents/$D" -d '{"fields":{}}'; done
echo "終わりました。https://steady-app.net/kanri/ を開き直すと、一覧が出ます。"
