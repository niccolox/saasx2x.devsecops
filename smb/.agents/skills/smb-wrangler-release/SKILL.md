---
name: smb-wrangler-release
description: Prepare a SaaSX2x SMB Worker release using Wrangler, D1, R2, KV, Queues and optional Durable Object managed Containers. Use for staging, resource plans or deployment review.
---
# Prepare a release

Read specs/Deployment-runbook.md sections B–D. Resolve the stage and repository root before running commands. Default to local planning when no stage is named.

1. Inspect package.json, the lockfile and both stage configurations. Run npm test, npm run plan and npm run dry-run. Use the explicit production config for a requested production dry run. Capture failures without credentials.
2. Check stage isolation, resource ownership, migration compatibility, pending job recovery and private bucket status. The planner only prints candidates. Match them against the live inventory before proposing creates.
3. If the processor is enabled, check the service binding and target application. Require a Docker build and cold-start, readiness and idle-stop evidence. Label a Worker-only dry run as partial.
4. Return a release record with scope, test counts, binding changes, expected expense, backup, prior version and rollback. For authorized execution follow the runbook. Stop on placeholders, missing authorization or drift. Never treat dry-run success as a live rollout.
