# Tax implementation boundary

The toolkit deliberately ships calculation primitives rather than a claimed South African statutory engine. `TaxRule` requires a jurisdiction, version, effective date, source URL, rounding method and verification flag. `statutory.ts` now includes source-verified 2026 and 2027 annual tables and a rule register, but the functions remain subject to professional review and do not reproduce all SARS PAYE deduction-table cases.

The tests verify arithmetic, historical/current table separation, date metadata, classifications, rounding and reconciliation; they do not verify a statutory filing outcome. Before production use, an accounting or tax professional must validate the source, effective period, thresholds, rebates, exceptions and rounding policy.

## Rule register

| Rule | Effective period | Source | Status |
|---|---|---|---|
| VAT 15% | 2025-05-01–current | [SARS VAT FAQ](https://www.sars.gov.za/faq/what-is-vat-and-who-needs-to-register/) | Source verified; professional review pending |
| Individual income tax 2026 | 2025-03-01–2026-02-28 | [SARS PAYE-GEN-01-G20](https://www.sars.gov.za/wp-content/uploads/Ops/Guides/PAYE-GEN-01-G20-Guide-for-Employers-iro-Employees-Tax-for-2026-External-Guide.pdf) | Source verified; annual calculation only |
| Individual income tax 2027 | 2026-03-01–2027-02-28 | [SARS individual rates](https://www.sars.gov.za/tax-rates/income-tax/rates-of-tax-for-individuals/) | Source verified; annual calculation only |
| Corporate income tax 2027 | 2026-04-01–2027-03-31 | [SARS companies and SBC](https://www.sars.gov.za/tax-rates/income-tax/companies-trusts-and-small-business-corporations-sbc/) | Source verified; deductions and special regimes excluded |
| UIF | 2021-06-01–current | [SARS UIF](https://www.sars.gov.za/types-of-tax/unemployment-insurance-fund/) | Source verified; exclusions require review |
| SDL | 2026-03-01–current | [SARS SDL](https://www.sars.gov.za/types-of-tax/skills-development-levy/) | Source verified; exemptions require review |
| Provisional tax 2027 | 2026-03-01–2027-02-28 | [SARS provisional tax guide](https://www.sars.gov.za/guide-to-provisional-tax/) | Source verified; estimate primitive only |

The register records `verifiedOn: 2026-12-05`, source URLs and version identifiers in the public API. `professionalReview` intentionally remains `not-performed`.
