# SaaSX2x SMB Cloudflare starter

Read [the onboarding specification](specs/SMB-onboarding.md) to select services and [the operator runbook](specs/Deployment-runbook.md) to rehearse a release. The broader backlog includes integrations beyond this code sample.

## Quick start

Use Node 24.2 or newer in the Node 24 line, npm and the included lockfile. Run from this directory.

```sh
npm ci
npm test
npm run plan
npm run dry-run
```

These checks require no live customer resources. The planner prints proposed create commands and never executes them. Its placeholder check is a local review aid. It cannot prevent direct Wrangler commands. For local simulation on a machine that allows loopback listeners, follow the runbook.

## What runs

A private Worker accepts small binary objects from one trusted service, stores them in R2 and inserts metadata into D1. A queue consumer compares object size before enabling download. An optional second Worker forwards size metadata to a Node Container. KV is reserved for optional cache use. The project includes two environment templates, a disabled WAF rule, a read-only inventory script, an initial SQL migration and offline tests.

**Pilot only.** A shared service token grants access to all files in one deployment. There is no user interface, end-user authorization, malware scanner, autonomous reconciliation, billing enforcement or automatic DNS cutover. Use synthetic data until the production requirements have been met. Do not expose this sample as a customer file sharing service.

## Project skills

Open this directory as the project root. The four project-scoped skill definitions live under `.agents/skills/`. They can also be read as operator instructions. They have no credentials or deployment authority.

| Skill | Example request |
|---|---|
| smb-cf-discovery | Inventory the approved zone and identify gaps before changing DNS. |
| smb-wrangler-release | Prepare a staging release plan and verify the resource bindings. |
| smb-edge-review | Review the proposed WAF policy against the customer’s critical routes. |
| smb-recovery | Rehearse recovery and prepare the customer handoff. |
