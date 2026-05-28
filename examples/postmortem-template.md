# Postmortem — [Incident title]

> **Blameless.** We analyze systems and decisions, not people. The goal is to prevent
> recurrence, not assign fault.

| Field | Value |
|---|---|
| Incident ID | INC-YYYY-NNN |
| Severity | SEV1 / SEV2 / SEV3 |
| Date | YYYY-MM-DD |
| Duration | HH:MM (detected → resolved) |
| Author | |
| Status | Draft / Reviewed |

## Summary
2–3 sentences a non-engineer can understand: what broke, who was affected, for how long.

## Customer impact
- Affected users / requests:
- Was data lost or corrupted? (yes/no — detail)
- SLO/error-budget impact:

## Timeline (auto-populated from CloudWatch / EventBridge, then refined)
| Time (UTC) | Event |
|---|---|
| 02:14 | Composite alarm `…-SEV1` entered ALARM |
| 02:15 | On-call paged |
| 02:18 | Acknowledged; investigation began |
| … | … |
| 02:41 | Remediation approved and applied |
| 02:52 | Metrics back to baseline; incident resolved |

## Root cause
What actually caused it (the technical/system reason). Use the "5 whys" if useful.

## Detection
- How did we find out? Did the right alarm fire at the right time?
- Time-to-detect. Was it acceptable? If not, why?

## Response
- What went well in the response?
- What slowed us down? (missing runbook step, unclear ownership, noisy alarms…)

## What went wrong (contributing factors)
- …

## Action items
| Action | Owner | Due | Priority | Status |
|---|---|---|---|---|
| | | | P1/P2 | Open |
| | | | | |

> Every action item gets an owner and a date, or it doesn't exist.

## Lessons learned
What does this teach us about the system that we didn't know before?
