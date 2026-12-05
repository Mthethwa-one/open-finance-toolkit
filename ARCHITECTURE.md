# Architecture

The toolkit is a dependency-free runtime TypeScript library. TypeScript is a development dependency. `src/index.ts` defines the entry point and re-exports reporting, depreciation and payroll helpers. The Node.js test runner exercises the compiled ESM entry point. The build emits JavaScript and declarations in `dist/`.

Calculations operate on caller-supplied data. There is no database, credential handling, network client, financial posting service or statutory-rate lookup. Keep new modules pure where practical and confine I/O to examples or optional tooling. Use documented integer minor units for money, avoid passing amounts through JavaScript `number`, and keep intermediates exact as long as practical. Validate input at API boundaries, including malformed input from JavaScript callers.

Add features in tested slices: shared invariants and dates first; policy-sensitive calculations behind explicit configuration; persistable structures only where interactions are defined. Changes to exported signatures or output semantics require compatibility review and a changelog entry.
