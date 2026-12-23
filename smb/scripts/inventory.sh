#!/usr/bin/env bash
set -eu
: "${CLOUDFLARE_ZONE_ID:?Set an approved read-only zone ID}"
[[ "$CLOUDFLARE_ZONE_ID" =~ ^[a-f0-9]{32}$ ]] || exit 2
cf zones get --zone "$CLOUDFLARE_ZONE_ID"
cf dns records list --zone "$CLOUDFLARE_ZONE_ID" --page 1 --per-page 100
echo "First DNS page only. Check pagination and collect remaining pages before approving changes." >&2
cf rulesets list --zone "$CLOUDFLARE_ZONE_ID"
