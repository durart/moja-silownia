#!/usr/bin/env bash
# Read-only comparison against an exact, already deployed commit.
set -euo pipefail
ref="${1:?full deployed commit SHA required}"
[[ "$ref" =~ ^[0-9a-f]{40}$ ]]
[[ "$(git rev-parse --verify "$ref^{commit}")" == "$ref" ]]
base='https://durart.github.io/moja-silownia/'
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
total=0
for prefix in '' 'preview/'; do
  assets=(index.html sw.js muscle-fatigue-core.js muscle-anatomy-art.js profile-core.js profile-ui.js profile.css ui-enhancements.js modules/exercise-knowledge-data.js modules/exercise-knowledge-core.js modules/exercise-knowledge-ui.js styles/exercise-knowledge.css)
  # Cover every tracked assistant JS/CSS asset, not merely the entry points.
  mapfile -t assistant < <(git ls-tree -r --name-only "$ref" -- "${prefix}assistant/" | grep -E '\.(js|css)$')
  [[ "${#assistant[@]}" -ge 21 ]]
  for file in "${assistant[@]}"; do assets+=("${file#"$prefix"}"); done
  for candidate in modules/muscle-stimulus-groups.js modules/muscle-stimulus-core.js modules/muscle-stimulus-ui.js styles/muscle-stimulus.css modules/adaptive-volume-core.js modules/adaptive-volume-ui.js styles/adaptive-volume.css modules/plan-optimizer-core.js modules/plan-optimizer-ui.js styles/plan-optimizer.css modules/coach-core.js modules/coach-ui.js styles/coach.css modules/analysis-sessions.js modules/coach-context-safety.js modules/storage-writer.js modules/storage-recovery.js modules/state-storage.js modules/bootstrap.js backup/backup-core.mjs backup/backup-local.mjs modules/junior-core.js modules/junior-ui.js; do
    if git cat-file -e "$ref:$prefix$candidate" 2>/dev/null; then assets+=("$candidate"); fi
  done
  if git cat-file -e "$ref:${prefix}modules/junior-core.js" 2>/dev/null; then assets+=(assets/graphics-r6/seed-95.webp); fi
  count=0
  for asset in "${assets[@]}"; do
    expected="$prefix$asset"
    git show "$ref:$expected" > "$tmp/expected"
    matched=false
    for attempt in $(seq 1 24); do
      if curl -fsSL --max-time 25 "$base$expected?verify=$ref" -o "$tmp/actual" && cmp -s "$tmp/expected" "$tmp/actual"; then matched=true; break; fi
      sleep 6
    done
    if [[ "$matched" != true ]]; then echo "Public asset mismatch: $expected"; exit 1; fi
    if [[ "$asset" == modules/storage-writer.js || "$asset" == modules/storage-recovery.js || "$asset" == modules/state-storage.js || "$asset" == modules/bootstrap.js || "$asset" == backup/backup-core.mjs || "$asset" == backup/backup-local.mjs ]] && git show "$ref:${prefix}sw.js" | grep -F "./$asset?v=2" >/dev/null; then
      curl -fsSL --max-time 25 "$base$expected?v=2" -o "$tmp/versioned"
      cmp "$tmp/expected" "$tmp/versioned"
      echo "PASS public versioned storage asset: $expected?v=2"
    fi
    if [[ "$asset" == modules/junior-core.js || "$asset" == modules/junior-ui.js ]]; then
      version=1
      [[ "$asset" == modules/junior-ui.js ]] && version=2
      curl -fsSL --max-time 25 "$base$expected?v=$version" -o "$tmp/versioned"
      cmp "$tmp/expected" "$tmp/versioned"
      echo "PASS public versioned Junior asset: $expected?v=$version"
    fi
    echo "PASS public asset: $expected"
    count=$((count+1))
  done
  echo "PASS public surface ${prefix:-production}: $count assets (including ${#assistant[@]} assistant modules)"
  total=$((total+count))
done
echo "PASS public asset total: $total; deployed SHA $ref"
