# Weekly KPI report (EXAMPLE, invented data)

## Goal
Email the leadership team a KPI summary every Monday.

## Owner
Head of operations.

## Trigger
Every Monday at 07:00.

## Inputs
- Sales export (CSV)
- Support ticket export (CSV)

## Steps
1. Pull both exports.
2. Compute totals and week-over-week change.
3. Write the summary text with a model.
4. Email it.

## Exceptions
- Export is empty: skip the send and alert the owner.

## Success metric
Report sent by 08:00 in 95% of weeks.
