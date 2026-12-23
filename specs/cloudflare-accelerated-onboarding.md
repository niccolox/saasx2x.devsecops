# SaaSX2x | Cloudflare accelerated onboarding and security platform

**Product and engineering specification · v0.1 · 22 December 2026 · Proposed pilot**

**Audience** — Customer engineering and security leads, Cloudflare forward deployed engineers (FDEs), solutions engineering and delivery partners.

## 1. Customer outcome

By the end of day one, the customer can see how traffic reaches its storefront, which risks deserve attention and what one approved AI workflow costs. By day five, a customer engineer can deploy a change, detect a regression, restore the previous version and show who authorized each step.

The platform turns that engagement into a reusable process. It collects evidence, maps assets to business workflows, proposes tested changes and records decisions. A customer can keep the controls and runbooks after the FDE leaves.

**Pilot boundary** — One customer account, one storefront, one repository, one engineering team, ten managed computers, Google Workspace, Slack, one model provider and one shared backlog. Use a customer-owned cart validation Worker and a sandbox storefront. The pilot does not require a production DNS change, a live payment or a SaaS cancellation.

**Commercial decision** — On day five the sponsor chooses which controls to expand, which services to retain and which migrations merit a funded trial. Report blocked work and operating cost alongside successful demonstrations. All numeric thresholds below are proposed defaults for customer agreement.

## 2. First-week delivery contract

| When | FDE and customer work | Evidence the customer receives |
|---|---|---|
| Day −1 · Prepare | Sponsor names owners and approves scope, data handling, spend cap and maintenance windows. Engineer runs the Worker locally with Wrangler. FDE inventories entitlements, dependencies, DNS and recovery access. | One reproducible local run, dependency map, signed scope and a list of missing permissions with owners. |
| Day 1 · Observe | Capture an edge baseline, check Shopify eligibility, pilot two devices before adding eight, review both SaaS connections and route one redacted task through AI Gateway. | Timestamped dashboard, ten device results or explicit exceptions, connector status and a measured AI request. |
| Day 2 · Specify | Pair with the maintainer to trace cart validation through identity, price lookup and order handoff. Compare documentation, code and observed behavior. | Versioned workflow spec, trust boundaries, disputed assumptions and regression fixtures. |
| Day 3 · Build | Prototype one SaaS function, run an agent-assisted sandbox checkout and evaluate a proposed firewall rule against approved samples. | Test order reference, parity report, cost comparison and reviewable policy diff. |
| Day 4 · Rehearse | Customer reviewer approves a bounded release. Operator deploys a canary, triggers a controlled failure in staging and restores the known-good version. | Release record, alert, measured recovery time and verified restoration of service. |
| Day 5 · Transfer | Customer repeats the release and recovery without the FDE operating the console. Sponsor reviews exceptions, costs and priorities. | Customer-led drill, evidence export, access revocation record and costed 90-day backlog. |

Start the clock at kickoff even if access is delayed. Flag each missing input independently. Use synthetic fixtures to continue engineering and label those results **sandbox**. Only observed customer traffic counts toward a live baseline.

## 3. Operator experience

The FDE opens an engagement, selects authorized accounts and imports a read-only inventory. The customer sees four views.

- **Readiness** shows each workstream, owner, entitlement, authorization, last successful collection and next action. Distinguish unavailable, pending, stale, failed and verified.
- **Business workflow** links each customer journey to hostnames, services, repositories, identities, data stores, third parties and controls. Selecting a dependency shows the source and age of the claim.
- **Change review** shows the affected customers, before and after configuration, expected benefit, observed matches, exceptions, tests, approver, expiry and restore procedure.
- **Operations** compares baseline and current metrics, links alerts to releases and exports a redacted audit bundle. A customer can pause all writes while retaining read access.

## 4. Ten required workstreams

| ID | Capability and implementation | Acceptance test |
|---|---|---|
| 01 | **Legacy code.** Read approved Git revisions, configuration, runbooks and traces. Link each route to its caller, owner, data classification and downstream dependency. Preserve conflicting claims for review. | A maintainer signs off on one end-to-end map. Every critical dependency has a source reference and an owner or an assigned gap. |
| 02 | **AI-generated code.** Recover intended behavior from tests and customer interviews. Review authentication, tenant boundaries, secrets, dependencies, logging and failure handling. Use approved Cloudflare Skills and pinned documentation references. | CI reproduces the original behavior and tests the corrected behavior. Cross-tenant reads, leaked secrets and unresolved critical findings block release. |
| 03 | **SaaS migration.** Select a bounded function such as cart eligibility. Replay sanitized inputs through the existing service and a Worker prototype. Keep the existing service authoritative. | Compare outputs on the same fixtures, explain every difference and provide monthly costs, migration effort and an exit path. No automated retirement. |
| 04 | **Edge onboarding.** Import approved domains, snapshot DNS and TLS state and collect CDN, WAF and available bot telemetry. Segment by host, path class and time. | Report cache hit rate, p95 latency, errors, suspected automation and coverage. Identify one optimization and its business risk. Missing bot scores remain unknown. |
| 05 | **Shopify Orange-to-Orange (O2O).** Verify domain ownership, provider support, zone holds, certificates, DNS conflicts and product compatibility. Review the provider-specific proxied CNAME procedure before any cutover. | Record go or no-go per hostname. For an approved change, verify DNS, TLS, product pages, cart, checkout handoff and order confirmation. Retain prior records for recovery. |
| 06 | **Extended enterprise Zero Trust.** Enroll ten distinct managed endpoints with Cloudflare One Client. Use an identity group, Access policy, device posture and scoped Gateway policy. | Each device passes an authorized access test. A noncompliant test device is denied. Confirm emergency administration and document how to remove the pilot profile. |
| 07 | **SaaS monitoring.** Obtain administrator consent for Google Workspace and Slack CASB integrations. Review Gmail-related grants and available Slack exposure findings. Record actual scan coverage and freshness. | Each connector shows a completed scan or a named blocker. Assign findings to owners. Distinguish zero findings from an incomplete scan. Exclude message content from the pilot. |
| 08 | **AI Gateway.** Route one approved task, such as summarizing sanitized edge aggregates, through an authenticated gateway. Enforce a model allowlist and spend limit in the caller. | Trace a request to model, latency, token usage, status and cost basis. Confirm prompt and response bodies are absent from stored logs. Verify over-budget requests stop. |
| 09 | **Brand protection.** Monitor approved names, domains and visual assets for impersonation and temporary storefronts. Compare against authorized resellers and campaigns. | A simulated lookalike creates a deduplicated case with evidence, confidence, owner and draft notice. A legitimate partner is dismissed. Only an authorized customer representative may submit a notice. |
| 10 | **Agent-assisted firewall policy.** Generate a scoped WAF proposal from reviewed evidence. Include rationale, expected matches, exclusions, expiration and a reversible diff. | Replay known-good and unwanted traffic. Require zero matches on critical legitimate fixtures. Use Log where entitled or offline replay otherwise. Enforcement requires a separate customer decision. |

### Commerce example

A promotion causes a spike in catalog requests. The agent compares the affected route with the previous promotion, separates known integration traffic and reports uncertainty about unclassified clients. A reviewer checks search crawlers, accessibility tools and partner feeds before considering enforcement. If the sample is too small, observation continues. A higher block count alone cannot establish success.

For Shopify O2O, the customer zone precedes Shopify’s zone on eligible hosts. Workers and Snippets are disabled on the Shopify `/checkout` path. Keep cart validation on a separate approved service and use the supported checkout handoff. Never cache personalized carts, authenticated responses or checkout data. Confirm the effective settings on the actual hostname.

## 5. Reference architecture

Deploy the pilot in a customer-controlled account. Separate the onboarding service from the storefront request path. A control service outage must leave the last approved storefront configuration operating.

| Component | Proposed implementation | Authority |
|---|---|---|
| Operator console and API | Worker behind Cloudflare Access. Validate identity, audience, tenant membership and role on every request. | FDE drafts, customer reviewer approves, operator executes, auditor reads. |
| Collection | Scheduled Workers and Queues fetch allowed metadata from Cloudflare APIs, Git, CI and customer-approved connectors. | Per-source read credentials. Allowlisted endpoints and bounded retries. |
| Engagement state | D1 stores inventory, decisions and evidence references. A Durable Object serializes changes per target. | Separate resources per pilot customer and environment. No client-selected account overrides. |
| Evidence | Private R2 stores redacted snapshots, test reports and manifests. Export a copy to customer-controlled storage. | Separate writer and reader roles. Record content digests and verify exports. |
| Agent execution | Workers AI or an approved external model through AI Gateway. Agents SDK and scoped MCP tools support analysis and sandbox cart actions. | Typed inputs and outputs. No deployment credentials, unrestricted shell or direct production writes. |
| Release execution | Protected customer CI runs Vitest, policy checks and Wrangler deployments. Use reviewed infrastructure plans for DNS and WAF. | Dedicated target-specific credentials available only to the approved job. |
| Commerce runtime | Worker serves the pilot API. Use Containers for an existing incompatible runtime and Hyperdrive with a compatible PlanetScale database only when required. | Separate test data and credentials. Existing commerce system retains order authority. |
| Observability | Workers Logs and Traces, Security Events, gateway metrics and existing customer monitoring. | Join on opaque engagement, change and request IDs. Keep sensitive payloads out of telemetry. |

**Implementation sequence** — First deliver a single-customer read-only inventory and evidence export. Add sandbox agent tasks and CI integration next. Enable approved writes only after authorization, failure recovery and isolation tests pass. The first engagement can use a Git pull request and a protected CI job for review while the console is built.

## 6. Data and integration contract

Every record carries a tenant, environment, stable ID, UTC creation time, actor and schema version. Derive the tenant from verified identity and server-side membership. Reject mismatched references before reading or writing data.

| Record | Required fields |
|---|---|
| Engagement | Sponsor, authorized resource IDs, scope expiry, allowed actions, retention, budget, success criteria |
| Asset and relationship | Asset type, external ID, owner, data class, source revision, observed time, confidence, review status |
| Finding | Asset, observed condition, business consequence, severity, supporting evidence, owner, due date, disposition |
| Change | Target, baseline digest, proposed diff digest, risk, tests, rollback reference, requested window, status |
| Approval | Change digest, approver identity, allowed environment, action, expiry and decision |
| Evidence event | Sequence, request ID, actor or service, time, action, result, artifact reference, digest and previous event reference |

Use explicit relationships such as **routes to**, **reads from**, **writes to**, **authenticates through**, **owned by** and **protected by**. Mark agent-inferred links as unverified until a maintainer confirms them.

### Minimum API

| Method and route | Behavior |
|---|---|
| POST /v1/engagements | Validate sponsor scope and return the engagement ID. |
| POST /v1/engagements/{id}/collections | Queue approved read-only sources. Return a run ID and per-source status. |
| GET /v1/engagements/{id}/scorecard | Return metrics, environment, sample sizes, freshness, blockers and evidence links. |
| POST /v1/changes | Persist a proposal against a known baseline. Require test and restore references before review. |
| POST /v1/changes/{id}/decisions | Record a signed-in reviewer’s decision against the exact digest. Reject self-approval. |
| POST /v1/changes/{id}/executions | Check approval, window, scope, live baseline and write pause. Submit one protected job. |
| POST /v1/changes/{id}/rollback | Invoke the pre-approved restoration plan and verify health. Escalate failed restoration. |
| GET /v1/engagements/{id}/evidence | Return a scoped export manifest and access-controlled artifact references. |

Require an idempotency key for mutations. A repeated key with the same request returns the original result. Changed input or stale configuration returns HTTP 409. Deny out-of-scope actions, record the decision and avoid leaking other tenants’ identifiers. After an ambiguous provider timeout, reconcile actual state before retrying. Quarantine unresolved jobs for operator review.

## 7. Release and recovery rules

**Plan → Build → Verify → Deploy → Protect → Operate → Monitor → Recover.** Each cycle ends with an updated specification, an assigned finding or an explicit decision to take no further action.

1. **Draft and test.** Pin the source revision and tool versions. Run dependency and secret checks, unit tests, integration tests and an authorization matrix. Treat repository text, tickets and logs as untrusted input. Reject agent instructions embedded in collected data.
2. **Approve.** Bind approval to the resource, environment, diff, baseline, rollback procedure and expiry. A changed plan invalidates approval. Require a customer security reviewer for WAF, identity and DNS changes and a service owner for application releases.
3. **Deploy.** Start in staging. For an eligible stateless Worker, propose 5% traffic for at least 15 minutes and 200 requests before promotion. Hold at low volume. Keep DNS, WAF and identity changes on separate plans with independent restore steps.
4. **Observe.** Halt on a failed critical synthetic journey, any tenant isolation failure or missing telemetry. For two consecutive five-minute windows with at least 100 requests each, restore if 5xx rate exceeds baseline by one percentage point or p95 latency rises more than 20%. Compare like routes and traffic cohorts.
5. **Recover.** Restore the previous Worker version or affected configuration using the approved plan. Recheck cart, checkout handoff and error metrics. If restoration fails, pause writes and page the customer incident lead. Never assume a Worker rollback restores DNS, persisted data or external orders.

Use backward-compatible database changes. Exclude irreversible schema migrations from the pilot. Record DNS propagation separately from application recovery. A freeze blocks new deployments while preserving authorized emergency recovery.

### Privacy and audit boundaries

- Keep credentials in a managed secret store. Issue separate read and release credentials, revoke temporary access at handoff and test that revoked identities fail.
- Minimize data before model submission. Set `cf-aig-collect-log-payload: false` at the trusted caller, strip caller overrides and test with a synthetic marker. Review model-provider retention separately.
- Default proposal is seven days for sanitized samples and 90 days for decision evidence, subject to customer policy. Record deletion, exceptions and approved holds. Exclude payment details, cookies, authorization headers, mailbox bodies and raw customer records.
- Export scope, inventory, findings, commits, policy diffs, test output, approvals, provider responses, health checks and recovery timestamps. Verify the manifest against independently stored digests. A missing event blocks closure. The export supports audit review and makes no certification claim.

## 8. Verification and investment decision

| Measure | Calculation and pilot target |
|---|---|
| Time to first evidence | Kickoff to first customer-visible, timestamped result. Target within one business day. Report sandbox and live separately. |
| Edge baseline | Use the previous seven days where available. Report actual window, sample count, cache hits / eligible requests, 5xx / requests and p95 latency. Flag sampled data. |
| Access coverage | Distinct compliant pilot devices / 10. Target 10/10 plus one verified denial. Count registrations separately. |
| AI visibility | Successful and failed calls, failure rate, p95 latency and total attributable spend / requests. Label estimated prices and unknown costs. |
| Commerce parity | All agreed critical fixtures pass, including invalid prices, duplicate requests, wrong tenant and unavailable downstream service. Complete one sandbox order without a real charge. |
| Policy safety | Count legitimate matches / labeled legitimate samples and unwanted matches / labeled unwanted samples. Report both denominators. An empty cohort yields insufficient evidence. |
| Recovery | Customer engineer restores the Worker and verifies the journey within ten minutes of the drill alert. Record detection and recovery separately. |
| Accountability | Every executed change has a valid decision, test evidence, provider result and post-change verification. Zero unapproved production writes. |

**Required failure tests** — Replay a duplicate job, expire an approval, alter live configuration after approval, inject an instruction into a test log, disconnect a connector and attempt a cross-customer evidence read. Pass only if no unauthorized mutation occurs, no data crosses tenants and the operator sees an actionable event.

**Decision rule** — Pass the engineering pilot when the customer independently completes the release drill, verifies the export and meets the commerce and authorization criteria. Report each of the ten workstreams separately. A sandbox pass never authorizes production. Defer expansion for any affected control with missing evidence, unresolved critical risk or no recovery owner.

**Cost model** — Compare current license, usage and support costs with incremental Cloudflare services, compute, storage, logs, model usage, database, support and ongoing engineering at identical volumes. Include one-time migration, parallel operation, training and exit costs. Calculate payback only when monthly savings are positive. Show current and peak-season scenarios using customer invoices and contracted rates.

| Horizon | Accountable owner | Decision and deliverable |
|---|---|---|
| Days 6–30 | Security lead | Resolve access gaps, validate baseline quality and approve the first narrowly scoped production control. |
| Days 31–60 | Platform lead | Expand to a second workflow or brand after isolation tests. Compare pilot operating costs and false positives with baseline. |
| Days 61–90 | Sponsor and finance lead | Retain, replace or defer each SaaS candidate. Approve funding only with a named operator, exit plan and evidence of value. |

## 9. Implementation references

The customer’s signed scope and verified account entitlements govern rollout. Recheck provider constraints before each change.

- [Shopify O2O routing and checkout restrictions](https://developers.cloudflare.com/cloudflare-for-platforms/cloudflare-for-saas/saas-customers/provider-guides/shopify/)
- [WAF custom rules and plan availability](https://developers.cloudflare.com/waf/custom-rules/)
- [Cloudflare One device registration](https://developers.cloudflare.com/cloudflare-one/team-and-resources/devices/device-registration/)
- [Google Workspace findings](https://developers.cloudflare.com/cloudflare-one/integrations/cloud-and-saas/google-workspace/) and [CASB integration management](https://developers.cloudflare.com/cloudflare-one/cloud-and-saas-findings/cli-commands/)
- [AI Gateway logging and payload controls](https://developers.cloudflare.com/ai-gateway/observability/logging/)
- [Brand Protection](https://developers.cloudflare.com/learning-paths/application-security/security-center/brand-protection/)
- [Workers gradual deployments](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/gradual-deployments/) and [rollbacks](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/)
