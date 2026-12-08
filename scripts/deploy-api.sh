#!/usr/bin/env bash
# Deploys an API image to Render and waits until that version is live.
# Usage: RENDER_DEPLOY_HOOK=... API_ORIGIN=https://... scripts/deploy-api.sh <image@digest> <version>
set -euo pipefail

image=${1:?Missing image}
version=${2:?Missing version}
: "${RENDER_DEPLOY_HOOK:?Set RENDER_DEPLOY_HOOK}" "${API_ORIGIN:?Set API_ORIGIN}"

curl --fail --silent --show-error --output /dev/null --request POST \
  "$RENDER_DEPLOY_HOOK&imgURL=$(jq --null-input --raw-output --arg image "$image" '$image | @uri')"
echo "Render accepted the deploy"

deadline=$((SECONDS + 600))
until [[ $(curl --silent --max-time 90 "$API_ORIGIN/api/health" | jq --raw-output .version 2>/dev/null) == "$version" ]]; do
  if ((SECONDS > deadline)); then
    echo "Version $version was not live after 10 minutes. Check the service's events in Render." >&2
    exit 1
  fi
  sleep 10
done
echo "Version $version is live"

direct=$(curl --silent --output /dev/null --write-out '%{http_code}' "$API_ORIGIN/api/status")
if [[ $direct != 403 ]]; then
  echo "The API answered a request that bypassed the Worker with $direct instead of 403. Is ORIGIN_SECRET set in Render?" >&2
  exit 1
fi
echo "Requests that bypass the Worker are rejected"
