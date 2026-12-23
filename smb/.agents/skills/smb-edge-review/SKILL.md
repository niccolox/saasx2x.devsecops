---
name: smb-edge-review
description: Review an SMB website cutover, Cloudflare DNS, TLS, caching, Shopify O2O and WAF custom rule changes. Use before proxy changes or firewall activation.
---
# Review edge changes

Read specs/SMB-onboarding.md requirements SMB-01 through SMB-06 and specs/Deployment-runbook.md section E.

1. Identify the exact hostname, DNS provider, origin type and owner. Compare the proposed change with a fresh snapshot. Check DNSSEC and mail continuity before nameserver work.
2. Inspect scripts/waf-rule.json as a disabled example. Reject example domains, duplicate refs, missing host constraints, unexpected broad skips and changes to unrelated rules.
3. Build a fixture matrix of method, host, route, expected result and observed result. Include permitted uploads, staff sign-in, checkout handoff, webhooks and other hosts. Use authorized sanitized fixtures. Do not send synthetic traffic to a live site without scope.
4. Report legitimate matches and total tested. Record unknown results explicitly. Require zero critical false positives and an approved disable path before enforcement. Return a diff and restoration procedure for the specific rule. Keep submission and activation separate.
