#!/usr/bin/env bash
# For the dedicated Actions checkout only. Receipt must be outside the checkout.
set -euo pipefail
receipt=${1:?usage: bing-save-receipt.sh RECEIPT_FILE}
today=$(date -u '+%Y-%m-%d')
manifest=data/page-manifest.json
ack_script=$(mktemp --suffix=.mjs)
trap 'rm -f -- "$ack_script"' EXIT
cp scripts/page-manifest.mjs "$ack_script"
git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
for attempt in 1 2 3 4 5; do
  git fetch --no-tags origin main
  git reset --hard FETCH_HEAD
  node "$ack_script" bing-ack "$receipt" "$today"
  git add -- "$manifest"
  if git diff --cached --quiet -- "$manifest"; then
    echo 'Bing receipt already recorded or superseded.'
    exit 0
  fi
  git commit -m 'chore: 保存 Bing 已確認的頁面指紋'
  if git push origin HEAD:refs/heads/main; then
    exit 0
  fi
  # Never re-submit to Bing to recover a failed push.
  if [ "$attempt" -lt 5 ]; then sleep "$attempt"; fi
done
echo '::error::Could not save Bing receipt after five pushes; recover receipt before rerunning.'
exit 1
