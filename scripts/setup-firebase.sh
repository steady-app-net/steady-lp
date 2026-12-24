#!/usr/bin/env bash
# GitHub の main から Firebase Hosting に公開できるように、Google Cloud の側を一度だけ用意する。
# Firebase のプロジェクトを作ったあと、そのプロジェクトの持ち主が Cloud Shell（https://shell.cloud.google.com）で流す。
#   bash scripts/setup-firebase.sh プロジェクトID
# 鍵のファイルは作らない。公開できるのは、このリポジトリの main だけ。何度流しても同じ形になる。
set -euo pipefail
P=${1:?プロジェクトIDを付けてください。例: bash scripts/setup-firebase.sh steady-lp-12345}
REPO_ID=1504400580 # steady-app-net/steady-lp の番号
SA=github-publish@$P.iam.gserviceaccount.com
gcloud config set project "$P" --quiet
gcloud services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com cloudresourcemanager.googleapis.com firebasehosting.googleapis.com --project "$P"
gcloud iam service-accounts describe "$SA" --project "$P" >/dev/null 2>&1 || gcloud iam service-accounts create github-publish --display-name "GitHub から公開" --project "$P"
for i in 1 2 3 4 5 6; do gcloud iam service-accounts describe "$SA" --project "$P" >/dev/null 2>&1 && break; sleep 5; done
gcloud projects add-iam-policy-binding "$P" --member "serviceAccount:$SA" --role roles/firebasehosting.admin --condition None --quiet >/dev/null
gcloud iam workload-identity-pools describe github --location global --project "$P" >/dev/null 2>&1 || gcloud iam workload-identity-pools create github --location global --display-name GitHub --project "$P"
gcloud iam workload-identity-pools providers describe steady-lp --workload-identity-pool github --location global --project "$P" >/dev/null 2>&1 || gcloud iam workload-identity-pools providers create-oidc steady-lp \
  --workload-identity-pool github --location global --project "$P" --issuer-uri https://token.actions.githubusercontent.com \
  --attribute-mapping "google.subject=assertion.sub,attribute.repository_id=assertion.repository_id" \
  --attribute-condition "assertion.repository_id == '$REPO_ID' && assertion.ref == 'refs/heads/main'"
POOL=$(gcloud iam workload-identity-pools describe github --location global --project "$P" --format 'value(name)')
gcloud iam service-accounts add-iam-policy-binding "$SA" --project "$P" --role roles/iam.workloadIdentityUser --member "principalSet://iam.googleapis.com/$POOL/attribute.repository_id/$REPO_ID" --quiet >/dev/null
echo; echo "できました。次の3行を、そのままスレッドに貼ってください（秘密の値は入っていません）。"
echo "FIREBASE_PROJECT=$P"
echo "GCP_PROVIDER=$POOL/providers/steady-lp"
echo "GCP_ACCOUNT=$SA"
