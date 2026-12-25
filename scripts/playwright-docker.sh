#!/usr/bin/env bash
# Runs Playwright inside the same pinned image as CI (decision 0058), so
# screenshots render exactly as they do there. Needs Docker.
#
#   scripts/playwright-docker.sh                     the whole main suite
#   scripts/playwright-docker.sh tests/visual.spec.ts --update-snapshots
#
# Arguments go to `playwright test`. The project folder is shared with the
# container; node_modules stays inside it, so your own node_modules (built
# for your system) is left alone. Extra `docker run` options, such as a
# proxy, can be given in PLAYWRIGHT_DOCKER_ARGS.
set -euo pipefail
cd "$(dirname "$0")/.."

image="$(grep -oE 'mcr\.microsoft\.com/playwright@sha256:[0-9a-f]{64}' .github/workflows/ci.yml | head -n 1)"
if [ -z "$image" ]; then
  echo "No pinned Playwright image found in .github/workflows/ci.yml." >&2
  exit 1
fi

# The image's Node.js has no corepack (Node 25 and later), so pnpm is installed
# at the version package.json's packageManager names.
pnpm_version="$(grep -oE '"packageManager": *"pnpm@[0-9.]+"' package.json | grep -oE '[0-9]+\.[0-9]+\.[0-9]+')"
if [ -z "$pnpm_version" ]; then
  echo "No pnpm version found in package.json's packageManager." >&2
  exit 1
fi

# shellcheck disable=SC2086 # PLAYWRIGHT_DOCKER_ARGS is split into options on purpose.
exec docker run --rm --ipc=host ${PLAYWRIGHT_DOCKER_ARGS:-} \
  -v "$PWD":/work -v /work/node_modules -w /work \
  -e PLAYWRIGHT_PINNED_IMAGE=1 -e ASTRO_TELEMETRY_DISABLED=1 \
  -e PNPM_VERSION="$pnpm_version" -e npm_config_store_dir=/tmp/pnpm-store \
  "$image" \
  bash -c 'npm install --global --silent "pnpm@$PNPM_VERSION" && pnpm install --frozen-lockfile && pnpm exec playwright test "$@"' playwright "$@"
