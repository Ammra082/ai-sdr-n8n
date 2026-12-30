# Sales research workflow

An n8n workflow for researching one prospect at a time, scoring fit and drafting outreach. Scores under seven enter a review queue. At seven or above the email branch can send through Gmail. LinkedIn outreach remains manual. Invalid model responses go to review.

## Setup and receipt handling

Import the JSON and configure the Tally form, Serper, Groq, Gmail and Google Sheets. Map both the leads and review worksheets. Use a test inbox and a sheet with synthetic rows first. The email branch records a Gmail message ID only after provider acceptance. Missing receipts and failures are marked unconfirmed for manual reconciliation. Acceptance does not prove inbox delivery. Check the provider log against the sheet before retrying. There is no automatic resend.

No measured conversion, cost or time savings are claimed.

## Offline checks

Run `node --test test-workflow.cjs` with Node 20 or later. These checks run locally with sample inputs. Import the inactive export into a separate test workspace, reconnect credentials and verify the provider responses with test accounts before enabling delivery.
