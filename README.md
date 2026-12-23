# Household Finance Dashboard

**[Open the interactive dashboard](https://carolinebyrnes25.github.io/household-finance-dashboard/) · [How I built it](https://carolinebyrnes25.github.io/household-finance-dashboard/engineering.html) · [Portfolio](https://carolinebyrnes25.github.io/carolinebyrnes25/)**

Between the two of us, we had checking and investment accounts, retirement plans, credit cards and accounts for our son. I wanted one place to see what we own, what we owe, where our money goes and how much we’re putting away.

[![Year-to-date household metrics and a monthly breakdown for both adults](preview.png)](https://carolinebyrnes25.github.io/household-finance-dashboard/)

## Explore a fictional family

The demo covers two adults, a child, five credit cards and seven investment accounts. It uses a year of sample records through December 20. All calculations run locally. No sign-in, bank connection or AI key is required.

- Switch **Everything** to **Household**. Both adults’ paychecks remain in joint checking. Their personal cards, balances and holdings leave the report.
- Open **Savings** to separate retirement contributions, net brokerage deposits and a child’s savings.
- Open **Investing** to inspect a holding across accounts. Remove the opening price to see why one return can be unavailable while a balance is still valid.
- Compare **Spending** by merchant and by payment source. Use the menu to review a purchase, apply a reimbursement or undo a decision.
- Open **Connections** to simulate a delayed feed.

## What runs behind the private dashboard

| Layer | Engineering decision |
| --- | --- |
| Ingestion | Plaid feeds, payroll evidence, historical statements and manual balances keep separate coverage dates. Scheduled and event-driven requests share a queue. |
| Reconciliation | Preserve original amounts and posting dates. Recompute from reviewed decisions so transfers, refunds, reimbursements and card payments count once. |
| Access | Serve separately authorized reports for shared and personal accounts. Apply the same boundary to search, details and AI context. |
| Portfolio | Reconstruct opening positions from the activity ledger. Combine daily valuations and external flows before calculating returns. |
| Reliability | Verify both reports against a common manifest. Track source freshness independently of job completion and preserve an auditable recovery path. |

[Read the engineering walkthrough with a working account selector →](https://carolinebyrnes25.github.io/household-finance-dashboard/engineering.html)

The production services and private records are excluded from this repository. The demo illustrates four account combinations, including independent personal views beyond the two permission sets in the private implementation. The question examples and data delays are simulated.

## Run the demo

Open `index.html` in a browser or serve this directory with a static web server. Run `node test.cjs` to check the reconciliation rules with Node.js. There are no package dependencies.

- [household.js](household.js) contains the synthetic records, account assignments and calculations.
- [dashboard.js](dashboard.js) renders the interface and handles changes during a visit.
- [test.cjs](test.cjs) checks that card and category totals, balance changes, investment gains and corrections reconcile across views.
