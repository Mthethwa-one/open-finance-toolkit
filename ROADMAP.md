# Roadmap

The initial public toolkit is a development library. Dates are not promises; planned items are not existing features.

1. **Foundation:** Complete. Lock dependencies; test supported Node versions; review provenance, API examples and release contents.
2. **Ledger and reporting:** Core primitives implemented and tested: dated journals, chart validation, duplicate references, locked periods, reversals, closing entries, control-account comparison, statement calculations, budget variance and cash-flow reconciliation. Persistence, account numbering policy and professional accounting review remain outside scope.
3. **Cash and working capital:** Dated ageing, allocations, credit notes and bounded one-to-one, one-to-many and many-to-one suggestions are implemented. Settlement discounts, refunds and automatic posting remain outside the release contract.
4. **Assets, finance and payroll arithmetic:** Configurable arithmetic, detailed payroll journals, bounded amortisation, portfolio covariance checks and additional ratios are implemented with tests. Statutory payroll, tax allowances and professional policy review remain outside the release contract.
5. **South African statutory research:** Keep verified, dated and sourced rate tables and calculation rules separate from general arithmetic. Require independent validation of effective dates, cases, exceptions and rounding before enabling statutory use. Nothing in this roadmap certifies SARS compliance.
6. **Distribution and education:** Add a reproducible end-to-end case study, validate declarations and package contents, review registry name availability, obtain approval, then consider npm and GitHub release distribution. Grow adoption by helping real users and accepting substantive external contributions, not by inflating metrics.
