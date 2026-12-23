# SaaSX2x DevSecOps

Cloudflare onboarding tools for small businesses and a private project board that turns incoming email into tasks for human review.

## Start here

- [Platform specification](specs/cloudflare-accelerated-onboarding.md)
- [SMB starter](smb/README.md) and [deployment runbook](smb/specs/Deployment-runbook.md)
- [Agentic Inbox projects](smb/inbox-pm/README.md) and [Cloudflare Access wrapper](smb/inbox-pm/access/)
- [Project skills](smb/.agents/skills/)

## Local checks

With Node 24.2 or later in the Node 24 series, run these commands from the repository root.

```sh
cd smb
npm test
npm ci
npm run plan
npm run dry-run
npx wrangler deploy --dry-run -c inbox-pm/wrangler.json
npx wrangler deploy --dry-run -c inbox-pm/access/wrangler.json
```

The tests use local fixtures. Review account identifiers, application policy, mailbox permissions and storage settings before deploying. This repository contains staging configuration and does not deploy automatically.

## Configure a private deployment

Replace the sample mailbox and hostname in a private deployment copy of the [project board](smb/inbox-pm/README.md), including the Access policy, Worker configuration and corresponding tests. Keep real settings out of public Git history. The mail connector rejects the sample domain.
