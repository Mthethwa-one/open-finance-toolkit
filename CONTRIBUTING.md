# Contributing

Use an issue to describe a reproducible problem or useful improvement before undertaking substantial work. Create a branch from current main, keep the change small, and explain the accounting assumptions and error behaviour. Discuss breaking API changes in advance.

- Use synthetic records only; never include credentials, confidential documents or commercial source.
- Add tests for both valid and invalid inputs. Verify exact expected values, not just that a call succeeds.
- Run `npm ci --ignore-scripts`, `npm test`, and `node examples/synthetic.mjs`.
- Declare new third-party material, review its licence and avoid new dependencies unless they solve a concrete need.
- By contributing, you confirm that you may license your contribution under the project’s [MIT licence](LICENSE).

Follow the [code of conduct](CODE_OF_CONDUCT.md). Maintainers should independently review correctness, security and documentation before integrating changes. Do not submit repetitive or trivial changes to increase activity counts.
