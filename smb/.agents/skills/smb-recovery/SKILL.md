---
name: smb-recovery
description: Rehearse an SMB Cloudflare rollback, verify D1 and R2 recovery, reconcile failed queues and prepare customer operations handoff.
---
# Verify recovery

Read specs/Deployment-runbook.md sections F–G and specs/SMB-onboarding.md section 5. Use staging and synthetic files for drills unless the customer explicitly scopes another target.

1. Record incident time, affected workflow, last known good Worker version, active image, database migration level, queue backlog, backup timestamp and affected edge changes.
2. Identify the smallest reversible action. Restore code separately from data, DNS and policies. Before any authorized write verify account, stage, snapshot and recovery owner. Preserve new business transactions and avoid replaying non-idempotent jobs.
3. For data recovery, compare an isolated restore with the backup manifest. Verify file hashes, metadata ownership, pending IDs, failed queue and access denial. Mark missing evidence as unresolved.
4. Report time to detection, time to verified service, data loss window, remaining customer impact and next owner. Include a redacted evidence index, access revocation, budget review and next restore date. Do not claim closure from a successful deploy command.
