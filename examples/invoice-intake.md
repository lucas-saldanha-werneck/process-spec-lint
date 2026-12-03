# Invoice intake (EXAMPLE, invented data)

## Goal
Read supplier invoices from the shared inbox and create draft bills in the accounting tool.

## Owner
Finance operations lead.

## Trigger
A new email with a PDF attachment arrives in the invoices inbox.

## Inputs
- PDF invoice
- Supplier list with tax IDs

## Steps
1. Download the attachment.
2. Use an LLM to extract supplier, date, total and tax ID.
3. Match the supplier to the supplier list.
4. Create a draft bill.

## Exceptions
- Tax ID missing: do not create the bill, open a ticket.
- Supplier not in the list: send to the finance lead.
- Total differs from the sum of the lines: flag for review.

## Human review
Finance approves every draft bill before posting.

## Success metric
At least 90% of invoices reach draft with no manual edit; zero bills posted without approval.

## Day 2
Weekly report of rejected drafts; the owner reviews extraction errors each month.
