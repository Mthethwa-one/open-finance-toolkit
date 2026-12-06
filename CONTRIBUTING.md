# Contributing

Open Finance Toolkit welcomes careful contributions from students, educators and developers. Start with the [contributor opportunity board](docs/contributor-opportunities.md) and choose one task with clear acceptance criteria.

Use an issue to describe a reproducible problem or useful improvement before undertaking substantial work. Create a branch from current main, keep the change small, and explain the accounting assumptions and error behaviour. Discuss breaking API changes in advance.

- Use synthetic records only; never include credentials, confidential documents or commercial source.
- Add tests for both valid and invalid inputs. Verify exact expected values, not just that a call succeeds.
- Run `npm ci --ignore-scripts`, `npm test`, `node examples/synthetic.mjs`, and `node examples/end-to-end.mjs`.
- Declare new third-party material, review its licence and avoid new dependencies unless they solve a concrete need.
- By contributing, you confirm that you may license your contribution under the project’s [MIT licence](LICENSE).

## Calculation review

Every calculation change must state its units, sign convention, currency assumptions, rounding policy, date boundaries and unsupported cases. Add an independently derived expected result and at least one invalid or boundary case. For accounting changes, demonstrate that debits equal credits and identify affected control accounts or statements. For tax changes, provide a primary source, jurisdiction, effective date, version and an explicit unverified status unless professionally validated.

## Pull requests and maintainer review

Use a focused branch and complete the pull request template. A maintainer checks API compatibility, deterministic results, test evidence, documentation, dependency/licence impact, security and whether the change belongs in the release scope. A green CI run is necessary but does not replace accounting, tax or security review. Do not claim professional certification or IFRS/SARS compliance.

## Responsible AI assistance

AI-assisted work is allowed only when the contributor understands and reviews every change. Disclose the tool/model and what it helped produce in the pull request. Do not use AI to impersonate a contributor, speak for a contributor in maintainer discussions, fabricate tests or invent sources. The contributor remains responsible for reproductions, calculations, licence checks and final wording. Never paste confidential records, credentials or proprietary source into an automated tool.

## Accessibility and educational contributions

Documentation should use headings, meaningful link text, keyboard-accessible examples and text alternatives for essential diagrams. Educational examples must explain the accounting principle before code and use fictional data. See [SUPPORT.md](SUPPORT.md) for reproducible reports and the opportunity board for scoped accessibility and teaching tasks.

Follow the [code of conduct](CODE_OF_CONDUCT.md). Maintainers should independently review correctness, security and documentation before integrating changes. Do not submit repetitive or trivial changes to increase activity counts.
