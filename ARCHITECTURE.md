# Architecture

The toolkit is a dependency-free runtime TypeScript library. TypeScript is a development dependency. `src/index.ts` defines the public entry point and re-exports the core journal, reporting, open-item, ledger, tax, payroll, asset, reconciliation, statement and finance modules. The Node.js test runner exercises the compiled ESM entry point. The build emits JavaScript and declarations in `dist/`.

Calculations operate on caller-supplied data. There is no database, credential handling, network client, financial posting service or statutory-rate lookup. Keep new modules pure where practical and confine I/O to examples or optional tooling. Use documented integer minor units for money, avoid passing amounts through JavaScript `number`, and keep intermediates exact as long as practical. Validate input at API boundaries, including malformed input from JavaScript callers.

Add features in tested slices: shared invariants and dates first; policy-sensitive calculations behind explicit configuration; persistable structures only where interactions are defined. Changes to exported signatures or output semantics require compatibility review and a changelog entry.

## Module boundaries

- `index.ts` and `ledger.ts` validate immutable journal structures, chart-of-account membership, duplicate references, periods, reversals, closing entries and control-account differences.
- `open-items.ts` is a dated AR/AP subledger view. It does not post to the general ledger; callers reconcile its `netOpen` to the related control account with `reconcileControlAccount`.
- `tax.ts` contains configurable arithmetic and rule metadata. No included rule is a verified SARS rate table. `verified: false` is intentional for synthetic examples.
- `payroll.ts` calculates supplied fictional employee inputs and produces a balanced journal. It does not determine statutory liability.
- `statements.ts` supplies calculation and reconciliation utilities, not complete statutory financial statements.
- `finance.ts` uses JavaScript numbers for rates and mathematical outputs; callers must set precision and rounding at their display or monetary boundary. IRR uses bounded Newton iteration and reports convergence failure.
- `statutory.ts` keeps dated South African source metadata and annual 2026/2027 calculations separate from generic tax arithmetic. PAYE is explicitly an annualized estimate, not a replacement for the SARS period deduction tables.
- No module persists data, sends transactions, handles credentials or calls an external service.
