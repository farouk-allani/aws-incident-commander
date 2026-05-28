# Well-Architected Framework Alignment

AWS Incident Commander is designed against the AWS Well-Architected Framework. The mapping
below is what makes the output *production-ready* rather than a demo.

## Operational Excellence (OPS)
- **Runbooks as code** — SSM Automation documents version-controlled alongside the infra,
  not in someone's head or a stale wiki.
- **Game-day testing** — Phase 6 generates a controlled fault-injection test so the response
  loop is proven in staging before it's needed in production.
- **Blameless postmortems** — the learning loop produces a timeline-populated template so
  every incident improves the system.
- **Observability before incidents** — dashboards, tracing, and saved queries exist on day
  one, not after the first outage.

## Reliability (REL)
- **Failure-mode detection** — alarms tied to the four golden signals (latency, traffic,
  errors, saturation) for each service.
- **Composite alarms** — a single root cause produces one actionable page, not ten.
- **Automated recovery** — safe, idempotent, reversible remediations run automatically;
  risky ones are gated.
- **Tested escalation** — tiered on-call defined in IaC, so there's always a next responder.

## Security (SEC) — SEC10: Incident response
- **Least-privilege automation roles** — every runbook's IAM is scoped to specific resource
  ARNs, never `*`.
- **Approval gates** — production state changes require explicit human approval before
  execution (`aws:approve`).
- **Auditability** — alarm state changes and automation executions are captured for the
  incident timeline.

## Cost Optimization (COST)
- **Log retention guidance** — the agent sets sane retention so logs don't accrue forever.
- **Alarm-count awareness** — composite alarms reduce alarm sprawl and per-alarm cost.
- **Runaway-cost guardrails** — auto-scaling/instance-replacement remediations are capped so
  a remediation loop can't scale to a surprise bill.
