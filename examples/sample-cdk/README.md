# Sample output — CDK (TypeScript)

This is an **illustrative sample** of what the AWS Incident Commander agent generates when a
user answers the interactive discovery for a public API on API Gateway + Lambda. It is not a
turnkey stack — it shows the *shape* of the output: detection, routing, observability, and an
SSM runbook with a production approval gate.

## What's here

`lib/incident-response-stack.ts` deploys:
- **Detection** — 5xx and p99-latency alarms, plus a composite SEV1 alarm so one root cause
  doesn't fire ten pages.
- **Routing** — SEV1/SEV2 SNS topics + an EventBridge rule on alarm state changes.
- **Observability** — a single golden-signals dashboard with an alarm-status widget.
- **Response** — an SSM Automation runbook whose remediation step is gated by `aws:approve`
  in production.

## How the agent would deploy it

```bash
npm install
npm run build
cdk diff      # agent shows you the blast radius and waits for confirmation
cdk deploy    # only after you confirm
```

Roll back with `cdk destroy`.

> Swap the email SNS subscription for a Slack/PagerDuty HTTPS subscription in production, and
> fill the `AutomationAssumeRole` / `ApproverArn` parameters with least-privilege values the
> agent collects during discovery.
