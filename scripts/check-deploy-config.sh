#!/usr/bin/env bash
# Checks that every setting a deploy needs is present and well formed. Prints names, never values.
set -uo pipefail

problems=0
fail() {
  echo "::error::$1 $2. Check it in Settings > Environments > ${ENVIRONMENT:-?} (docs/deployment.md)."
  problems=$((problems + 1))
}
check() {
  local name=$1 pattern=$2 hint=$3
  local value=${!name-}
  if [[ -z $value ]]; then
    fail "$name" "is missing or empty"
  elif [[ ! $value =~ $pattern ]]; then
    fail "$name" "$hint"
  fi
}

check APP_URL '^https://[^/[:space:]]+$' 'must be https://<host> with no path and no "/" at the end'
check API_ORIGIN '^https://[^/[:space:]]+$' 'must be https://<host> with no path and no "/" at the end'
check CLOUDFLARE_ACCOUNT_ID '^[0-9a-f]{32}$' 'must be the 32-character Account ID'
check CLOUDFLARE_API_TOKEN '^[^[:space:]"]+$' 'must be only the token, without spaces or quotes'
check RENDER_DEPLOY_HOOK '^https://[^[:space:]"]+$' 'must be only the deploy hook URL from Render'
check DATABASE_URL_DIRECT '^postgres(ql)?://[^[:space:]"]+$' 'must start with postgresql:// and have no spaces or quotes'
check ORIGIN_SECRET '^[A-Za-z0-9]{32,}$' 'must be at least 32 letters or digits'

if [[ ${DATABASE_URL_DIRECT-} == *-pooler.* ]]; then
  fail DATABASE_URL_DIRECT 'is a pooled connection; migrations need the direct one'
fi

if ((problems > 0)); then exit 1; fi
echo "All deploy settings are present"
