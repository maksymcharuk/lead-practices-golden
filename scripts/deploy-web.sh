#!/usr/bin/env bash
# Deploys the built web app and the Worker to Cloudflare and waits until the new build is served.
# Usage: scripts/deploy-web.sh <environment> <version>
set -euo pipefail

environment=${1:?Missing environment}
version=${2:?Missing version}
: "${APP_URL:?Set APP_URL}" "${API_ORIGIN:?Set API_ORIGIN}" "${ORIGIN_SECRET:?Set ORIGIN_SECRET}"
index=apps/web/dist/web/browser/en/index.html

secrets=$(mktemp)
trap 'rm -f "$secrets"' EXIT
jq --null-input '{ ORIGIN_SECRET: env.ORIGIN_SECRET }' >"$secrets"

npm run deploy --workspace=edge -- --env "$environment" --var "API_ORIGIN:$API_ORIGIN" \
  --secrets-file "$secrets" --message "$version"

deadline=$((SECONDS + 120))
until curl --silent --max-time 10 "$APP_URL/en/" | cmp --silent - "$index"; do
  if ((SECONDS > deadline)); then
    echo "$APP_URL does not serve the new build after 2 minutes" >&2
    exit 1
  fi
  sleep 5
done
echo "The new web build is live"

status=$(curl --silent --max-time 90 "$APP_URL/api/status")
if [[ $status != *'"database":"up"'* ]]; then
  echo "Unexpected status through the Worker: $status. Does ORIGIN_SECRET match in GitHub and Render?" >&2
  exit 1
fi
echo "The Worker reaches the API and the database"
