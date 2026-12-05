# Tax implementation boundary

The toolkit deliberately ships calculation primitives rather than a claimed South African statutory engine. `TaxRule` requires a jurisdiction, version, effective date, source URL, rounding method and verification flag. A caller may supply an official rule after checking the relevant SARS or government publication, but the repository does not embed a current PAYE, UIF, SDL, VAT or corporate-income-tax table.

The tests use synthetic rates only. They verify arithmetic, date selection, classifications, rounding and reconciliation; they do not verify a statutory filing outcome. Before production use, an accounting or tax professional must validate the source, effective period, thresholds, rebates, exceptions and rounding policy.
