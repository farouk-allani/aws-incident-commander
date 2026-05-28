# How to use AWS Incident Commander

## Prerequisites
- An AWS account with permissions to create CloudWatch, EventBridge, SNS, SSM, and IAM
  resources (an admin or a scoped CloudFormation/Terraform execution role).
- **AWS CLI v2** configured — `aws configure sso` via IAM Identity Center is recommended.
- **Node.js + AWS CDK** *or* **Terraform** installed, depending on your IaC choice.
- *(Recommended)* The **AWS Knowledge MCP server** connected to your agentic tool so the
  grounding step pulls current AWS guidance.

## Steps
1. Install an agentic coding tool: **Kiro CLI** ([kiro.dev](https://kiro.dev)), Amazon Q CLI,
   or Claude Code.
2. Copy the full prompt from [`../prompt/aws-incident-commander.md`](../prompt/aws-incident-commander.md).
3. Paste it into your tool and run it.
4. Answer the interactive discovery questions one at a time (the agent confirms each answer).
5. At each build phase, the agent shows the IaC **diff** and waits for your confirmation
   before deploying. Deploy to a non-prod environment first.
6. Use the generated game-day test to verify the whole loop works on purpose, in staging.

## Use case
Any team running a real workload on AWS that hasn't built proper incident response, or whose
alerting is noisy and runbook-less. It closes the gap between "we have CloudWatch metrics" and
"we can actually respond to an outage at 2 AM." Solo founders through to platform teams.

## Expected outcome
A deployed, version-controlled incident response system: severity-tiered alarms that don't
spam, EventBridge routing to your channel, SSM runbooks with production approval gates, a
single golden-signals dashboard, an escalation policy, a blameless postmortem template, and a
game-day test that proves it all works before you need it.

## Troubleshooting
- **No test page received** → confirm the SNS subscription (email subscriptions need a
  one-time confirm click) and check the topic access policy.
- **Alarm stuck in INSUFFICIENT_DATA** → the metric isn't publishing at the alarm's period;
  lower the period or fix the dimension names.
- **SSM runbook fails with AccessDenied** → the automation role is missing a specific action;
  the agent prints the exact least-privilege policy to add.
- **Auto-remediation didn't trigger** → by design, prod state-changes require the `aws:approve`
  gate; check the approver inbox/channel.
