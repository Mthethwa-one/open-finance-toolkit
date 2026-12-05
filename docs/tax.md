# Tax implementation boundary

The toolkit deliberately ships calculation primitives rather than a claimed South African statutory engine. `TaxRule` requires a jurisdiction, version, effective date, source URL, rounding method and verification flag. A caller may supply an official rule after checking the relevant SARS or government publication, The generic module does not embed statutory tables; the separate reference-estimate module below covers selected SARS rates. Complete statutory PAYE remains unimplemented.

Generic tests use synthetic rates, while the reference module has dated published-rate fixtures. They verify arithmetic, date selection, classifications, rounding and reconciliation; they do not verify a statutory filing outcome. Before production use, an accounting or tax professional must validate the source, effective period, thresholds, rebates, exceptions and rounding policy.


## Source-reviewed South African reference estimates (2026-12-05)

The separate `za-tax.ts` module exposes deliberately named estimates, not statutory filing engines. The source-reviewed date, bounded coverage, jurisdiction, identifier, version and outstanding professional review are recorded by `zaTaxReference`. Half-up rounding to cents is an engineering convention, not verified SARS filing/withholding rounding. Inputs must already be correctly classified and denominated in ZAR cents.

| Reference | Coverage implemented | Source |
| --- | --- | --- |
| Standard VAT | 14% from 2017-04-01 through 2018-03-31; 15% from 2018-04-01 through 2026-12-05 | [Current VAT](https://www.sars.gov.za/types-of-tax/value-added-tax/), [2018 change](https://www.sars.gov.za/media-release/27-march-2018-sars-ready-to-implement-vat-rate-increase/), [2025 withdrawal](https://www.sars.gov.za/businesses-and-employers/my-business-and-tax/vat-connect-issue-19-june-2025/) |
| UIF | 1% each employee and employer, monthly eligible remuneration capped at R17,712, from 2021-06-01 through review date | [UIF](https://www.sars.gov.za/types-of-tax/unemployment-insurance-fund/) |
| SDL | 1% of supplied leviable monthly base; forecast threshold R500,000 or less and other exemption flag; bounded to 2026-03-01 through review date | [SDL](https://www.sars.gov.za/types-of-tax/skills-development-levy/) |
| Ordinary individual annual tax | 2026 and 2027 assessment years, published bracket bases, marginal rates, primary and age rebates, threshold metadata | [Individual rates](https://www.sars.gov.za/tax-rates/income-tax/rates-of-tax-for-individuals/) |
| Ordinary corporate income tax | 28% for assessment ends 2022-04-01 through 2023-03-30; 27% through 2027-03-31 from 2023-03-31 | [Corporate rates](https://www.sars.gov.za/tax-rates/income-tax/companies-trusts-and-small-business-corporations-sbc/) |
| Provisional tax | Caller-supplied annual estimate and eligible credits/payments only | [Provisional tax](https://www.sars.gov.za/types-of-tax/provisional-tax/) |
| PAYE | Constant monthly remuneration annualized estimate only; do not use it instead of SARS withholding tables | [2027 employers guide](https://www.sars.gov.za/guide-for-employers-in-respect-of-employees-tax-2027/) |

Coverage bounds reflect what was researched, not necessarily statutory cessation dates. Unknown dates fail closed. Annual tax tables use published base amounts instead of deriving base tax by accumulating rounded marginal slices. Income, exemptions, deemed remuneration, medical credits, directives, special taxpayers, employment periods, penalties, filing adjustments and other complex rules are excluded. Independent professional review and legislative cross-check remain release gates; no tax filing, certification or statutory compliance claim is made.

### Annualized estimate added during consolidation
`zaAnnualizedPayeEstimate` assumes constant monthly taxable remuneration for a complete tax year. It applies the date-selected annual table and rebates for age at year-end, divides by 12 and rounds half-up to cents. It returns `statutoryWithholdingVerified: false`. It excludes statutory period tables, medical credits, directives, variable compensation, incomplete tax years, deductions and special employment cases. The published 2026 and 2027 bracket bases and rebates were cross-checked against the [SARS individual rates page](https://www.sars.gov.za/tax-rates/income-tax/rates-of-tax-for-individuals/) on 2026-12-05. The [SARS employer deduction table guide](https://www.sars.gov.za/guide-for-employers-in-respect-of-tax-deduction-tables/) remains the source for future statutory implementation and independent review.
