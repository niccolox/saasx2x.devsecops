# SaaSX2x | Cloudflare SMB onboarding specification

**v0.1 · 22 December 2026 · Pilot design**

One customer-owned account, one domain, one service and one named operator. The first release protects the current site and proves a private file workflow in staging. Hosting, mail and business software can stay with existing providers. Expand only after the customer verifies cost, ownership and recovery.

## 1. Select the smallest viable installation

| Profile | Include | Defer until justified |
|---|---|---|
| Local business with a hosted website | Account recovery, DNS, mail continuity, TLS, CDN, available WAF controls, uptime and billing alerts | Application migration, databases, Containers |
| Business with a portal or custom API | Add Workers, Access, D1 metadata, private R2 files, Queues and an isolated staging service | KV unless caching is useful, Containers unless runtime dependencies require them |
| Retailer or multi-site operator | Add per-brand ownership and test orders, partner webhooks, approved bot controls, inventory reconciliation and a controlled release per site | Replacing Shopify, ERP or the source database |
| Business with a remote team | Add identity provider, Access, Tunnel for private services, device enrollment, Gateway and eligible SaaS checks | Fleet-wide enforcement before a pilot and recovery test |

Use cf for account and zone administration, Wrangler for the application, and the registrar or provider console for external changes. Assign exactly one configuration owner to each resource. Import existing Terraform-managed resources into the inventory and keep changes in their original source of truth.

## 2. Intake and ownership

Collect the legal owner, technical owner, billing administrator, escalation contact, maintenance window, monthly ceiling, acceptable downtime and acceptable data loss. Document customer locations, data residency requirements, sensitive data types, retention and deletion obligations. Do not accept regulated data until its processing and storage have been reviewed.

Record registrar, authoritative nameservers, DNSSEC status, current records and TTLs, certificates, origin, mail host, identity provider, applications, repositories, SaaS vendors, external integrations, data stores and backup locations. Include traffic peaks, upload sizes, request volume, support hours, provider contracts and unsupported features. Record who can restore access if the primary administrator is unavailable.

Require two tested customer recovery paths, MFA for administrators, individual identities and a password manager. Use separate scoped credentials for discovery, application deployment and edge policy changes. Restrict each to the intended customer and environment. Keep secrets outside Git, agent prompts, terminal history, CI output and evidence exports. Record expiry and revocation tests.

## 3. Delivery gates

| Stage | Operator work | Acceptance evidence |
|---|---|---|
| Day −1 | Inventory business dependencies, owners and recovery access. Agree limits and obtain customer scope. | Every critical service has an owner and rollback path. Missing access is explicit. |
| Day 1 | Preserve DNS, mail and edge settings. Measure latency, errors and caching. Check backup freshness. | Timestamped baseline, successful inbound and outbound mail tests, one approved change plan. |
| Day 2 | Build isolated staging. Bind D1, R2 and queues. Test a synthetic file and denied access. | One byte-for-byte round trip, denied anonymous access and separate resource identifiers. |
| Day 3 | Rehearse WAF changes and optional Container processing. Pilot identity controls. | Critical test journeys remain functional. Failed jobs are visible. One authorized and one denied identity recorded. |
| Day 4 | Rehearse recovery, restore a sample backup and compare costs. | Operator can restore service and retrieve the correct file. Sponsor accepts the forecast. |
| Day 5 | Customer repeats deployment and rollback. Review risks and decide whether to cut over. | Signed go/no-go, alert drill, evidence export and 30-day operating calendar. |

These are planning targets. Registrar changes, third-party approval or inaccessible backups may extend cutover. A staging pass authorizes no production changes.

## 4. Functional backlog

| ID | Required behavior | Verification |
|---|---|---|
| SMB-01 | Snapshot all DNS pages. Preserve MX, SPF, DKIM, DMARC, CAA, SRV, verification records and provider-specific DNS-only hosts. | Compare before and after from two independent resolvers. Test mail delivery and authentication headers. |
| SMB-02 | Choose full-zone delegation or a supported alternative. Coordinate DS records with the registrar. For a standard nameserver move, remove the prior DS, verify its removal before switching, then publish and verify the new DS when stable. Use a specialist plan for uninterrupted DNSSEC. | No validation failures. Retain the former DNS provider and records through the agreed rollback window. |
| SMB-03 | Proxy eligible web hosts after origin and certificate tests. Use Full (strict) for validated HTTPS origins. Preserve redirect behavior. Add HSTS only after testing every affected host. | Browser and origin checks pass, no redirect loop, certificate alert routed. Restrict direct origin access only after verifying the alternate admin path. |
| SMB-04 | Cache fingerprinted public assets. Bypass login, cart, checkout, personalized responses and private files. Review compression, stale assets and purge procedures. | Two users cannot see each other’s responses. Record cache status and p95 before and after. |
| SMB-05 | Review available managed rules, bot controls, rate limits, DDoS visibility and Turnstile on abuse-prone forms. Verify Turnstile tokens server-side. Scope exceptions narrowly with an owner and expiry. | Test legitimate forms, payment callbacks, APIs, webhooks, monitors and an approved synthetic denial. Do not send browser challenges to machine clients. |
| SMB-06 | Protect staff consoles with Access and MFA. Use Tunnel for suitable private origins. Pilot two devices, then up to ten or the full smaller team. Review Gateway, Gmail and Slack only with consent and supported plans. | Record allowed, denied, offboarded and emergency access. Distinguish unsupported scans from clean results. |
| SMB-07 | Separate local, staging and production code, secrets, DNS and storage. Prefer service bindings for internal Workers. Use authenticated webhooks, replay protection and idempotency keys for external writes. | Wrong-environment deployment fails review. Duplicate order events cause one business effect. |
| SMB-08 | D1 stores relational metadata. Keep existing SQL systems authoritative where required and consider Hyperdrive for compatible databases. Use KV only for rebuildable, stale-tolerant lookups. Use Durable Objects for serialized coordination. | Migration tested on a copy. Losing KV cannot grant access or lose orders. Reconcile source and target counts. |
| SMB-09 | Private R2 objects use opaque keys. Enforce user and organization ownership, size policy, file type validation, quarantine, scanning, retention and deletion before accepting external files. Disable public bucket domains. | Unauthorized reads fail. Verify restore by checksum, quarantine by controlled fixture and deletion against retention policy. |
| SMB-10 | Queue work with bounded retries, dead-letter handling, duplicate safety and reconciliation. Containers run only approved dependencies, as non-root, with minimal egress, resource budgets and no durable local state. | Simulate missing object, processor outage, duplicate event and restart. Confirm recovery without silently losing jobs. |
| SMB-11 | Log redacted events with request, environment and release IDs. Monitor uptime, errors, latency, suspicious traffic, queue age, database growth, backup age and spend. | Trigger a test alert with owner, severity, escalation and runbook. Never log file bodies or credentials. |
| SMB-12 | For optional AI tasks, require an approved provider, AI Gateway, metadata-only logging, redaction, a cost ceiling and human review. Brand monitoring can draft impersonation reports for customer approval. | One traceable request, no stored test payload, and a rejected over-budget task. No automated takedown. |

For Shopify, verify Orange-to-Orange eligibility per hostname. Test catalog, cart, checkout handoff, payment and fulfillment in a sandbox. Keep Worker logic outside the provider-controlled checkout path.

## 5. Operating and commercial controls

**Proposed pilot thresholds** — Page the operator on two consecutive failed synthetic journeys or any unauthorized disclosure. Investigate a pending job older than five minutes, any dead-letter message, a failed backup or missing telemetry. Compare p95 with like traffic. Pause rollout on a sustained 20% regression or a one percentage point increase in 5xx rate over two five-minute windows with 100 requests each. Low volume requires manual verification.

**Recovery** — Target ten minutes to restore Worker code in a drill. Separately agree maximum data loss and restoration time for DNS, files, database and third-party services. Start with daily encrypted independent backups only if 24 hours of data loss is acceptable. For orders or irreplaceable uploads require a tighter, tested recovery design. Record D1 Time Travel eligibility and window. Keep an independently recoverable copy of R2 files and a matching database manifest. Test a restore to an isolated destination before cutover and quarterly thereafter.

**Budget** — Model normal and peak monthly costs from zone subscriptions, paid Workers, requests and CPU, storage and operations, database rows read/written, queue operations including retries, active Container time and resources, logs, identity seats, AI usage and support. Add migration labor and parallel-provider charges separately. Compare with verified current invoices. Configure alerts at 50%, 80% and 100% of the approved budget where possible. Alerts alone do not cap spend. Limit optional processing, preserve core requests and escalate unexpected usage.

**Handoff** — Give the customer account ownership, inventory, current and previous releases, configuration snapshots, restore references, test results, costs, renewal dates and support contacts. Revoke temporary access. Review incidents and spend weekly for month one. At day 30 decide what to retain, improve or remove. Review permissions quarterly and on every departure.

## 6. Product references

- [Cloudflare CLI](https://developers.cloudflare.com/cf/) and [Wrangler configuration](https://developers.cloudflare.com/workers/wrangler/configuration/)
- [DNS proxy status](https://developers.cloudflare.com/dns/manage-dns-records/reference/proxied-dns-records/), [DNSSEC](https://developers.cloudflare.com/dns/dnssec/) and [Full (strict)](https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/full-strict/)
- [WAF custom rules](https://developers.cloudflare.com/waf/custom-rules/) and [ruleset API](https://developers.cloudflare.com/waf/custom-rules/create-api/)
- [Private and public R2 access](https://developers.cloudflare.com/r2/buckets/public-buckets/) and [D1 recovery](https://developers.cloudflare.com/d1/reference/time-travel/)
- [Container scheduling](https://developers.cloudflare.com/containers/guides/migrate-to-durable-object-scheduling-policy/) and [pricing](https://developers.cloudflare.com/containers/pricing/)
