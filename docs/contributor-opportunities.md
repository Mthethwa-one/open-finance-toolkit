# Contributor opportunity board

These are bounded, real maintenance tasks for Open Finance Toolkit. They are not promises of assignment, payment, employment or merge. Before starting, check the current issue and branch state and comment on the relevant issue if one exists.

All work must use fictional data, preserve the MIT licence, include tests and follow [CONTRIBUTING.md](../CONTRIBUTING.md). Expected results must be derived independently of the implementation.

| ID | Audience | Task | Acceptance criteria | Verification |
|---:|---|---|---|---|
| 1 | Accounting student | Add a worked double-entry example for a cash sale and customer invoice | Explain source documents, postings and balances; no new API | Example output and balanced journal test |
| 2 | Accounting student | Add a credit-note and partial-settlement exercise | Show invoice, credit, allocation and remaining open amount | Independent bigint arithmetic and ageing assertion |
| 3 | Accounting lecturer | Review the fictional lifecycle case for teaching clarity | Identify ambiguous terminology and propose precise wording | Reviewer checklist; no calculation changes without evidence |
| 4 | Accounting lecturer | Add a trial-balance teaching worksheet | Include debit/credit columns, answer key and an unbalanced variant | Totals reconcile; invalid case fails |
| 5 | Accounting specialist | Add control-account reconciliation fixtures | Cover matching, mismatch and unapplied amounts | Receivables/payables control differences are explicit |
| 6 | Accounting specialist | Add a period-boundary example | Cover inclusive dates, leap day and locked period | Date validation and boundary tests pass |
| 7 | TypeScript developer | Improve public type examples in `docs/api-guide.md` | Examples compile against `dist/index.d.ts` | Build plus example execution |
| 8 | TypeScript developer | Add a typed error-handling example | Show safe handling of validation failures without string matching | Test stable error class/code contract, or document if not stable |
| 9 | TypeScript developer | Add an export-surface regression test | Detect accidental removal of public exports | Build and import test |
| 10 | Python developer | Add a Python script that reads the fictional JSON dataset | Preserve integer amounts as strings and explain conversion | Script output matches documented totals |
| 11 | Python developer | Add a CSV-to-fictional-journal teaching adapter | No persistence or real-data claims; validate malformed rows | Unit tests for valid, missing and negative fields |
| 12 | Financial mathematician | Add independently derived annuity examples | Document units, timing convention and precision limits | Reference values and undefined-input tests |
| 13 | Financial mathematician | Add IRR convergence edge-case fixtures | Cover multiple sign changes and non-convergence | Explicit result/error status; no guessed root |
| 14 | Financial mathematician | Review ratio denominator conventions | Check turnover, ROE, WACC and cash-cycle numerators | Written derivations and regression tests |
| 15 | Software tester | Add property tests for journal balance invariants | Generate bounded synthetic postings and reject invalid mutations | Property suite plus resource bounds |
| 16 | Software tester | Add date fuzz cases around leap years | Exercise invalid calendar dates and period endpoints | Deterministic seed and reproducible failures |
| 17 | Documentation contributor | Improve the FAQ with unsupported statutory features | Clearly distinguish estimates from PAYE/UIF/SDL withholding | Link to tax boundary and no fabricated rates |
| 18 | Documentation contributor | Add a release verification checklist | Include clean install, tests, package contents and checksum | Checklist matches actual scripts |
| 19 | Accessibility contributor | Audit docs headings, link text and keyboard order | Fix concrete WCAG-oriented barriers without tracking | Keyboard review and link validation |
| 20 | Accessibility contributor | Add text alternatives to essential diagrams or tables | Preserve meaning in plain text and narrow viewports | Manual keyboard/mobile check and documentation review |

## Contribution review gates

1. Confirm the task is still needed and does not duplicate an open change.
2. Use only synthetic inputs and record independent expected values.
3. Run `npm ci --ignore-scripts`, `npm test`, the relevant example and `git diff --check`.
4. Review API, security, licence and documentation effects.
5. Open a focused pull request and wait for maintainer review; do not assume a green workflow means acceptance.
