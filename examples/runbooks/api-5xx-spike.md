# Runbook — API 5xx Spike

**Severity:** SEV1 (full/partial outage) · **Read this on your phone. Breathe. Work the steps.**

> Linked from the `checkout-api-SEV1` composite alarm. If you got paged, the API is returning
> elevated 5xx errors.

## 0. Acknowledge (30 seconds)
- Ack the page so the escalation timer pauses.
- Post in the incident channel: `Investigating checkout-api 5xx — <your name>, <time>`.

## 1. Confirm the symptom (read-only — safe)
- Open the **`checkout-api-incident-response`** dashboard. Look at the 5xx and p99 widgets.
- Run the saved Logs Insights query **"what is erroring"** (last 15 min).
- Decide: is this real user impact, or a single noisy dependency?

## 2. Find what changed (read-only — safe)
The most common cause of a sudden spike is a recent change.
- Any deploy / config change / feature flag flip in the last hour?
- Run the saved query **"what changed"** (deployment + error-rate overlay).
- Check the health of downstream dependencies (database, third-party APIs).

## 3. Decide the remediation path
| If… | Then… |
|---|---|
| A recent deploy correlates with the spike | **Roll back** the deploy (fastest safe fix). |
| A downstream dependency is failing | Enable the **circuit breaker / fallback**; the dependency owner is paged separately. |
| Throttling / capacity | Trigger the **scale-out** remediation step (capped). |
| Unknown | Stay read-only. Escalate to secondary on-call. Do **not** guess on prod. |

## 4. Remediate (production = approval-gated)
- The SSM runbook `checkout-api-api-5xx-remediation` will request approval before any state
  change in production. Approve only when you understand the blast radius.
- After the action, watch the dashboard for 5 minutes. Errors should trend down.

## 5. Stand down
- When 5xx is back to baseline and stable for 10 minutes, declare the incident resolved.
- Post the resolution time in the channel.

## 6. Afterwards (within 48h)
- Fill in `examples/postmortem-template.md`. Blameless. Capture the timeline and 1–3 action
  items so this can't happen the same way twice.

---
**Escalation:** if not making progress within the SEV1 response window (15 min), page the
secondary on-call. Asking for help early is good incident command, not failure.
