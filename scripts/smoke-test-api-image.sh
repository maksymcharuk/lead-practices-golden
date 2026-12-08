#!/usr/bin/env bash
# Checks that an API image can migrate a database, serve requests and shut down cleanly.
# Usage: DATABASE_URL=postgres://... scripts/smoke-test-api-image.sh <image>
set -euo pipefail

image=${1:?Usage: smoke-test-api-image.sh <image>}
: "${DATABASE_URL:?Set DATABASE_URL}"
port=3200
container=api-smoke-test-$$

cleanup() {
  docker logs "$container" 2>/dev/null || true
  docker rm --force "$container" >/dev/null 2>&1 || true
}
trap cleanup EXIT

run=(docker run --network host --env DATABASE_URL)

"${run[@]}" --rm "$image" node apps/api/src/db/migrate.ts
"${run[@]}" --rm "$image" node apps/api/src/db/seed.ts
"${run[@]}" --detach --name "$container" --env PORT=$port --read-only --cap-drop ALL "$image" >/dev/null

curl --fail --silent --show-error --retry 20 --retry-delay 1 --retry-connrefused \
  "http://localhost:$port/api/health" >/dev/null
status=$(curl --fail --silent --show-error "http://localhost:$port/api/status")
[[ $status == *'"database":"up"'* ]] || { echo "Unexpected status: $status" >&2; exit 1; }

user=$(docker exec "$container" id -un)
[[ $user == node ]] || { echo "The container runs as $user, expected node" >&2; exit 1; }

docker stop --time 10 "$container" >/dev/null
exit_code=$(docker inspect --format '{{.State.ExitCode}}' "$container")
[[ $exit_code == 0 ]] || { echo "Shutdown failed with exit code $exit_code" >&2; exit 1; }

echo "API image works"
