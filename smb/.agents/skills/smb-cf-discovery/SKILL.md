---
name: smb-cf-discovery
description: Inventory a small business Cloudflare account, identify DNS and email dependencies, and plan a staged onboarding without modifying resources.
---
# Discover the customer environment

Read specs/SMB-onboarding.md sections 1–3. Select a profile based on actual business workflows. List unknown owners, recovery paths, budget and risk constraints before discussing migration.

1. Confirm the customer account and authorized domain. Without access, produce a clearly labeled intake checklist and use the example configuration only.
2. With approved read access, follow Deployment-runbook.md section A. Run bash scripts/inventory.sh only in a protected session. Collect all pages and compare the result to registrar and old-provider exports. Never paste raw DNS verification values into a report.
3. Flag mail records, DNSSEC, external stores, TLS dependencies, private origins and services with no recovery path. Keep unsupported controls distinct from verified controls.
4. Return a table of service, owner, evidence timestamp, current state, proposed action, plan dependency and rollback. End with the first reversible improvement and open blockers. Do not change DNS or buy services during discovery.
