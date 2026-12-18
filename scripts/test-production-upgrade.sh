#!/usr/bin/env bash
# Exercise the exact preceding production release; never use a rolling branch.
set -euo pipefail
legacy_ref=$(node -p 'require("./tests/release-expectations.json").integrity.previousReleaseRef')
[[ "$legacy_ref" =~ ^[0-9a-f]{40}$ ]]
candidate_version=$(node -p 'require("./tests/release-expectations.json").surfaces.production.version')
legacy=$(mktemp -d "${RUNNER_TEMP:-${TMPDIR:-/tmp}}/gym-legacy.XXXXXX")
trap 'rm -rf -- "$legacy"' EXIT
git archive "$legacy_ref" | tar -x -C "$legacy"
legacy_version=$(node -e '
  const fs=require("node:fs");
  const index=fs.readFileSync(process.argv[1],"utf8");
  const hit=/<title>Moja Siłownia v(\d+\.\d+\.\d+) — Programy treningowe<\/title>/.exec(index);
  if(!hit) throw Error("No stable production version in the pinned archive");
  console.log(hit[1]);
' "$legacy/index.html")
if [[ "$legacy_version" == "$candidate_version" ]]; then
  echo "Upgrade baseline matches the candidate version: $candidate_version" >&2
  exit 1
fi
printf 'Testing production update and rollback: %s → %s (baseline %s)\n' "$legacy_version" "$candidate_version" "$legacy_ref"
LEGACY_VERSION="$legacy_version" LEGACY_APP="$legacy" node tests/upgrade-browser.cjs
