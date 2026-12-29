#!/bin/bash
# 設置：CF_ACCOUNT=<アカウントID> [CF_TOKEN=<トークン>] bash tools/ai-worker/deploy.sh （トークンは ファイルに 書かない）
set -e; cd "$(dirname "$0")"; U=https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT:?}/workers/scripts/himatsubushi-ai; H=(); [ -n "$CF_TOKEN" ] && H=(-H "Authorization: Bearer $CF_TOKEN")
M='{"main_module":"worker.js","compatibility_date":"2026-12-01","observability":{"enabled":false},"bindings":[{"type":"ai","name":"AI"},{"type":"ratelimit","name":"LIMIT","namespace_id":"1001","simple":{"limit":30,"period":60}}]}'
curl -sS "${H[@]}" -X PUT "$U" -F "metadata=$M;type=application/json" -F "worker.js=@worker.js;type=application/javascript+module" | tr -d '\n ' | cut -c1-400; echo
curl -sS "${H[@]}" -X POST "$U/subdomain" -H 'content-type: application/json' -d '{"enabled":true,"previews_enabled":false}' | tr -d '\n ' | cut -c1-200; echo
