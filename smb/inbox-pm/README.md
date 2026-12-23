# SaaSX2x | Agentic Inbox projects

Target URL **https://devsecops.example.com/projects**. The [Access wrapper](access/index.js) is the only browser entry point. A separate private Worker processes tasks and serves the board over a service binding. A mail-only connector attaches to [Cloudflare Agentic Inbox](https://github.com/cloudflare/agentic-inbox). There is no public email ingestion endpoint.

| Setting | Selected value |
|---|---|
| Access application | [Exact host policy](access/application.json), eight-hour session |
| Owner and intake mailbox | owner@example.com |
| Project extraction | [OpenAI GPT-OSS-20B](https://developers.cloudflare.com/workers-ai/models/gpt-oss-20b/) on Workers AI |
| Model licensing | US-developed, Apache 2.0 open weights. No US-only inference location is implied. |
| Publishing | Wrapper only. Backend, database, queue and inbox remain separate. |

The HTML demo uses synthetic requests in memory. Its simulated identity and data are independent of the hosted app.

## Intake and decisions

1. The upstream email handler parses and stores the original message. The connector requires both the SMTP envelope address and selected inbox mailbox to match the configured project address. Use direct To delivery. Aliases, CC-only and BCC-only mail are outside this pilot.
2. The producer sends the internal message ID, sender, thread, source key, subject and up to 4,000 plain-text characters through Cloudflare Queues. No attachments or HTML are forwarded. The dedicated queue and its dead-letter queue may contain sensitive text. The consumer applies best-effort redaction before sending subject and excerpt to Workers AI. Redaction cannot guarantee removal of secrets. Restrict intake to approved data.
3. Workers AI proposes one task per email. The Worker validates the title, project, priority, owner and explicit calendar date. Sender and model instructions have no tool authority. Invalid model responses, informational messages and HTML-only mail remain in Review. The sender, source key, inbox ID and a short excerpt are retained in D1.
4. Reviewers can edit the proposal, approve it or dismiss it. Follow-ups show related tasks by inbox thread and require their own review. Use the visible thread context to decide whether to update an existing card and dismiss a duplicate. Names are labels, with no implied account provisioning or notifications.
5. The board supports Ready, Doing, Blocked, Done and reopening. Select any card to see source details and revision history. Search by task, project, owner or sender. Refresh to fetch new mail. Updates use optimistic concurrency and D1 triggers record a revision in the same transaction. No email is sent by this extension. Check the original inbox agent's drafting and sending settings separately.

## Local checks

Use Node 24, Python 3 and Wrangler 4.176.0. Run from the inbox-pm directory. The parent SMB starter provides Wrangler when installed. For a standalone copy use npx wrangler@4.176.0.

```sh
node --test --test-isolation=none test/*.test.js
node tools/demo.js
npx wrangler@4.176.0 deploy --dry-run
npx wrangler@4.176.0 deploy --dry-run -c access/wrangler.json
cf zero-trust access applications create --dry-run --body "$(cat access/application.json)"
```

Tests use the actual SQL migration in SQLite with mocked AI and queue messages. They do not call a live provider. The demo is separate from the real inbox. The production board requires a verified Access identity even when the upstream app is running locally.

## Staging deployment

Use a separate staging account or isolated project resources. Confirm the account, budget, approved mailbox and named reviewers. These commands create billable resources. Inventory existing resources before creating anything. Keep a backup of the original inbox revision and configuration.

1. Confirm the actual inbox provider. The connector processes new direct deliveries only when Agentic Inbox receives owner@example.com. If another provider owns delivery, leave the existing MX records alone. A provider-authorized connector or verified copy route is required first. Do not turn on a catch-all or redirect unrelated mail. Confirm which data may enter the queue and model before enabling intake.
2. Verify the correct Cloudflare account and zone, current DNS, existing Access applications, provider login and hostname ownership. Check for conflicting records, wildcard or path-specific policies and bypasses. Do not overwrite an existing application. Prefer an identity provider with enforced MFA.
3. Create missing resources for the private Worker. Copy the actual D1 ID into wrangler.json in place of the sample UUID before remote migration. Keep the service name synchronized with access/wrangler.json.

```sh
npx wrangler@4.176.0 whoami
npx wrangler@4.176.0 d1 create inbox-pm-staging
npx wrangler@4.176.0 queues create inbox-pm-failed-staging
npx wrangler@4.176.0 queues create inbox-pm-staging
npx wrangler@4.176.0 d1 migrations apply DB --remote
npx wrangler@4.176.0 deploy --dry-run
npx wrangler@4.176.0 deploy
```

4. Create the Access application only if no application exists for this host. If one exists, reconcile it with the policy by review. Verify exactly one email is permitted and record the application's audience tag. Supply it to the wrapper via ACCESS_AUD. An unset or mismatched audience denies all requests. The wrapper reads [Cloudflare's verified Access context](https://developers.cloudflare.com/workers/configuration/cloudflare-access/) on direct requests. Keep it free of static asset routing. Never expose the backend through public routes or another untrusted service binding.

```sh
cf zero-trust access applications create --body "$(cat access/application.json)"
# First deployment denies all requests until the correct audience is configured.
npx wrangler@4.176.0 deploy -c access/wrangler.json
npx wrangler@4.176.0 secret put ACCESS_AUD -c access/wrangler.json
```

5. Verify a signed-out browser sees Access, a different authenticated account is denied, and the owner reaches /projects. Confirm the API has identical protection and cross-site updates are denied. Verify dashboard logs and D1 using synthetic data before processing real mail.
6. Apply the intake hook from this directory to a clean upstream checkout. It reads the mailbox and queue from wrangler.json. It edits two files and creates no browser route. If upgrading a prior connector, remove the old PROJECT_PM binding and /projects proxy from the inbox checkout first. Keep upstream Access protection enabled for the inbox itself.

```sh
python3 tools/connect.py /path/to/agentic-inbox
git -C /path/to/agentic-inbox diff -- workers/index.ts wrangler.jsonc
```

7. Regenerate upstream types, type-check, build and deploy the inbox through its existing release pipeline. Confirm PROJECT_INTAKE is the only added binding. Verify direct delivery against the envelope address and selected mailbox, a duplicate, an unrelated mailbox and HTML-only mail. Check for exactly one proposal per distinct task email and verify it needs human approval. This does not replace the upstream inbox's separate email drafting model.
8. During rollback, disable intake first. Restore the prior wrapper or detach its custom domain while Access is still enforcing policy. Keep the private service off all public hostnames.

## Operations and recovery

- Set usage alerts for model calls, queue depth, oldest pending job, failed dispatch and dead letters. Add inbound volume limits and an approved sender policy before opening intake to external customers. The address in From is untrusted. No sender may approve work.
- The original inbox write and enqueue are separate operations. A producer failure logs the inbox ID. Compare the mailbox against D1 regularly. Recover missed items from authorized originals using the same source key or record them manually. There is no automatic historical backfill. Without a Message-ID, only byte-identical raw mail deduplicates. Concurrent retries can cause extra inference but only one stored task per key.
- Restrict database exports. Agree retention for mail, queues, task excerpts, snapshots and backups. Implement scheduled deletion before handling private customer data. D1 history is an operational record, not immutable audit storage.
- Roll back the inbox connector first to stop new work. Drain or pause the consumer, reconcile the failed queue and preserve the database. Restore the previous private Worker revision if needed. Do not drop data during code rollback.
- Preflight status in this build covers a connector application against upstream main, TypeScript syntax transpilation, local unit tests and a Wrangler dry run. Full upstream compilation, actual email delivery, Access, D1, queues and live Workers AI require staging verification.
