# AWS Incident Commander

**An AI agent prompt that builds your incident response system *before* the 2 AM page.**

> Submission to the **AWS Prompt the Planet Challenge** · Operational Excellence · Reliability

Most teams build observability *after* their first outage. So the engineer who gets paged at
2 AM faces noisy alarms that don't mean anything, no runbook, and no automation. **AWS
Incident Commander** flips that: it's an agent persona you run inside an agentic coding tool
(Kiro CLI, Amazon Q CLI, or Claude Code) that designs and deploys a complete, production-grade
incident response system as Infrastructure-as-Code — *before* the incident.

It doesn't give you dashboards-as-decoration. It gives you a response system.

---

## What it builds

| Layer | What you get |
|---|---|
| **Detection** | CloudWatch alarms on the four golden signals, composite alarms so one root cause doesn't fire ten pages, anomaly detection, log metric filters |
| **Routing** | EventBridge classification into SEV1/2/3 → SNS → your channel (Slack / PagerDuty / email / AWS Chatbot), every page linked to its runbook |
| **Response** | SSM Automation runbooks per failure mode — diagnosis (read-only) then remediation, with an **approval gate before any production state change** |
| **Escalation** | Tiered primary → secondary on-call, defined in IaC (no tribal knowledge) |
| **Observability** | One golden-signals dashboard, X-Ray / Application Signals tracing, saved Logs Insights queries for "what changed / what's erroring / what's the blast radius" |
| **Learning loop** | Auto-populated blameless postmortem template + action-item tracker |
| **Game day** | A controlled fault-injection test so you prove the whole loop works *on purpose*, in staging, before you need it for real |

It grounds itself in current AWS guidance via the **AWS Knowledge MCP server** on every run, so
thresholds and remediation patterns reflect today's best practices, not stale assumptions.

---

## The prompt

The full, copy-paste-ready prompt lives in **[`prompt/aws-incident-commander.md`](prompt/aws-incident-commander.md)**.

## Quick start

1. Install an agentic coding tool — **Kiro CLI** ([kiro.dev](https://kiro.dev)), Amazon Q CLI, or Claude Code.
2. (Recommended) Connect the **AWS Knowledge MCP server** so the grounding step fires.
3. Configure AWS CLI v2 (`aws configure sso` via IAM Identity Center is ideal).
4. Copy the prompt from [`prompt/aws-incident-commander.md`](prompt/aws-incident-commander.md) and paste it into your tool.
5. Answer the interactive questions one at a time. Review every plan/diff before it deploys.

See **[`docs/how-to-use.md`](docs/how-to-use.md)** for the full walkthrough.

## What the output looks like

A realistic sample of what the agent generates is in **[`examples/`](examples/)**:
- [`examples/sample-cdk/`](examples/sample-cdk/) — generated CDK (TypeScript): alarms, composite alarm, SNS routing, EventBridge rule, dashboard, and an SSM runbook with a production approval gate.
- [`examples/runbooks/api-5xx-spike.md`](examples/runbooks/api-5xx-spike.md) — the human-readable runbook a responder reads on their phone at 2 AM.
- [`examples/postmortem-template.md`](examples/postmortem-template.md) — the blameless postmortem the loop produces.

## Well-Architected alignment

Maps to **Operational Excellence**, **Reliability**, **Security (SEC10 incident response)**, and
**Cost Optimization**. Full mapping in **[`docs/well-architected-mapping.md`](docs/well-architected-mapping.md)**.

## Safety by default

- No alarm without an action; no auto-remediation of stateful/destructive resources without a human approval step.
- Production remediations default to dry-run / approval-required, with blast-radius caps so a runaway loop can't scale to bankruptcy.
- Least-privilege IAM scoped to specific ARNs — never `*`.

## About

Built by Farouk — full-stack/cloud engineer (AWS Developer Associate, CKA). The discipline here
is borrowed from a prior career in operational incident command: detect early, respond by
runbook, escalate cleanly, and learn without blame.

## License

[MIT](LICENSE)
