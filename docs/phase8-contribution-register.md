# Phase 8 External Contribution Register

Research date: 2026-12-06  
Owner: Codex (technical preparation only)  
Submission policy: no external issue comments, claims, pushes or pull requests have been made. Every external submission requires owner approval after the project-specific checks below. All financial examples and reproductions use synthetic data.

## Screening method

Each candidate was checked read-only through the public GitHub API for current issue state, comments, assignees and issue-linked pull requests. The repository default branch and head commit were recorded on the research date. Root contribution instructions, licence and AI guidance were checked where the candidate advanced beyond initial screening. An absent AI-specific policy is recorded as **not verified permission**.

Statuses mean:

- **Ready for owner approval**: a local patch exists and the required targeted checks passed.
- **Conditional GO**: technically plausible, but a maintainer clarification, project-specific review or environment check remains.
- **NO-GO**: duplicate, already resolved, assigned, not reproducible, policy-blocked or otherwise unsuitable now.

## Fresh opportunity register

| ID | Repository / issue | Issue state and maintainer activity | AI policy and contribution rules | Upstream head | Reproduction / implementation / tests | Patch | Owner approval | External PR / feedback / merge | Next action |
|---:|---|---|---|---|---|---|---|---|---|
| 1 | [pandas #72643](https://github.com/pandas-dev/pandas/issues/72643) | Open; no competing PR; one informal claimant comment | `AGENTS.md` requires AI disclosure, complete human review and `pandas-review`; BSD-3-Clause; PR template requires tests and whatsnew | `1d841418aa9a00911453d938d73a8799b52e4f0c` | Reproduced: installed 2.2.3 emitted `,1,2`; patched upstream emitted `0,label,value`; focused 9 passed; full `test_to_csv.py` 165 passed / 10 skipped; `git diff --check` passed | `/tmp/phase8/pandas`, branch `phase8-pandas-72643`, commit `67f17f146fe39dc6c40ab3d6e78e0357aca5bd77` | Conditional GO; owner must review/disclose AI use and accept the project’s review requirement | None; no maintainer feedback beyond issue thread | Run pandas-review as an independent review, then request owner approval |
| 2 | [numpy-financial #36](https://github.com/numpy/numpy-financial/issues/36) | Open; maintainer explicitly requested an ASV `pmt()` benchmark; no competing PR found | BSD-3-Clause; root files inspected; no AI-specific policy found, so permission is not inferred | `031ed55d322b7aad57311b9d63b589c79df942a1` | Narrow benchmark added; Ruff and Python compilation passed; ASV execution was not completed because ASV tried to create a networked environment and the source requires Python >=3.13 while the free environment is 3.12 | `/tmp/phase8/numpy-financial`, branch `phase8-numpy-financial-36`, commit `aca71e0ea4bd8277961930d2bc95d9f212704b3d` | Conditional GO; maintainer policy confirmation and Python 3.13/ASV run required | None | Owner/maintainer approval before submission; rerun ASV in supported environment |
| 3 | [beancount #1056](https://github.com/beancount/beancount/issues/1056) | Open; issue discussion says include-order contract needs a decision; no competing PR | GPL-2.0-only; no root AI policy found; maintainer clarification required before behavior change | `a8dfa67d85d93412a5873844789f7b619f9132e1` | Reproduced the split-file ordering failure; initial build blocked by missing `/usr/bin/m4`; user-local GNU m4 1.4.19 allowed `uv build --wheel` to pass; no patch made because contract is unsettled | No patch | NO-GO for submission; Conditional GO only for a design discussion after maintainer decision | None; issue comments explicitly defer implementation | Do not implement until include traversal and tie-breaker semantics are accepted |
| 4 | [Sphinx #13180](https://github.com/sphinx-doc/sphinx/issues/13180) | Open but active PRs #14559 and #14621 implement the requested reorder | Sphinx contribution rules apply; no AI permission inferred | `456bf308c6fdf530a7f3e03098462470381bca93` | Duplicate work identified from full issue thread and linked PR search | None | NO-GO | Competing PRs | Monitor only |
| 5 | [Sphinx #12323](https://github.com/sphinx-doc/sphinx/issues/12323) | Open; active PR #14828 and prior related PRs | Sphinx rules; no AI permission inferred | `456bf308c6fdf530a7f3e03098462470381bca93` | Duplicate implementation already under review | None | NO-GO | PR #14828 active | Do not duplicate |
| 6 | [Sphinx #9093](https://github.com/sphinx-doc/sphinx/issues/9093) | Open; multiple active PRs #14619 and #14635 | Sphinx rules; no AI permission inferred | `456bf308c6fdf530a7f3e03098462470381bca93` | Duplicate theme CSS fixes already proposed | None | NO-GO | Competing PRs | Do not duplicate |
| 7 | [Sphinx #11537](https://github.com/sphinx-doc/sphinx/issues/11537) | Open; active PR #14771 | Sphinx rules; no AI permission inferred | `456bf308c6fdf530a7f3e03098462470381bca93` | Duplicate extension implementation | None | NO-GO | PR #14771 active | Do not duplicate |
| 8 | [Sphinx #3591](https://github.com/sphinx-doc/sphinx/issues/3591) | Open; active PR #14785 and `awaiting:review` | Sphinx rules; no AI permission inferred | `456bf308c6fdf530a7f3e03098462470381bca93` | Duplicate autosummary work | None | NO-GO | PR #14785 active | Do not duplicate |
| 9 | [JupyterLab #12178](https://github.com/jupyterlab/jupyterlab/issues/12178) | Open; maintainer identified apputils code; contributor said they would submit, no linked PR found | Jupyter governance and repository rules require review; AI policy not verified | `a02b38e0bf5c1cf18c3f1c634018c50a05436959` | Plausible UI defect, but no local build or browser regression prepared | None | Conditional GO | No PR found; contributor claim remains | Ask maintainer whether work is still available before implementation |
| 10 | [JupyterLab #16145](https://github.com/jupyterlab/jupyterlab/issues/16145) | Open accessibility request; maintainer welcomed an apputils plugin and discussed API design; contributor is exploring | Jupyter governance; AI policy not verified; accessibility API design requires maintainer alignment | `a02b38e0bf5c1cf18c3f1c634018c50a05436959` | Not implemented; scope spans apputils, logger and announcements | None | Conditional GO | No competing PR found, but design is unsettled | Seek maintainer clarification before code |
| 11 | [JupyterLab #6443](https://github.com/jupyterlab/jupyterlab/issues/6443) | Open; active PR #19100 | Jupyter governance; AI policy not verified | `a02b38e0bf5c1cf18c3f1c634018c50a05436959` | Duplicate package metadata change | None | NO-GO | PR #19100 active | Do not duplicate |
| 12 | [jupyter_server #1008](https://github.com/jupyter-server/jupyter_server/issues/1008) | Open; reporters could not provide current reproduction; no active PR | Jupyter governance; AI policy not verified | `c4c5a51d2cf77d31a266376582ee05c4d661ad4b` | Not reproduced from current checkout; no patch | None | NO-GO | Maintainer requested a current reproduction | Do not patch without reproducible failure |
| 13 | [jupyter_server #746](https://github.com/jupyter-server/jupyter_server/issues/746) | Open; long design discussion about first-request XSRF semantics; no accepted approach | Jupyter governance; security-sensitive behavior; AI policy not verified | `c4c5a51d2cf77d31a266376582ee05c4d661ad4b` | No implementation; security behavior needs maintainer decision | None | Conditional GO | Maintainer clarification required | Do not change auth/XSRF behavior speculatively |
| 14 | [jupyter_server #642](https://github.com/jupyter-server/jupyter_server/issues/642) | Open; assigned to `jess-x`; proposed IRKernel integration | Jupyter governance; cross-language CI and dependency policy apply | `c4c5a51d2cf77d31a266376582ee05c4d661ad4b` | Not attempted; requires IRKernel/R test infrastructure | None | NO-GO | Assigned and environment-heavy | Find an unassigned test-only issue instead |
| 15 | [jupyter_server #250](https://github.com/jupyter-server/jupyter_server/issues/250) | Open; active PR #1689 covers security docs/templates | Jupyter security process; do not improvise disclosure workflow | `c4c5a51d2cf77d31a266376582ee05c4d661ad4b` | Duplicate security-documentation work | None | NO-GO | PR #1689 active | Do not duplicate security changes |
| 16 | [jupyter_server #342](https://github.com/jupyter-server/jupyter_server/issues/342) | Open label but terminal implementation moved to `jupyter_server_terminals`; historic PRs exist | Jupyter governance; AI policy not verified | `c4c5a51d2cf77d31a266376582ee05c4d661ad4b` | Current checkout no longer contains the old implementation path; not an actionable patch | None | NO-GO | Issue is stale/architecturally displaced | Confirm a replacement issue with maintainers |
| 17 | [jupyter_server #424](https://github.com/jupyter-server/jupyter_server/issues/424) | Open; earlier rename PR #428 was closed and current issue is stale | Jupyter governance; AI policy not verified | `c4c5a51d2cf77d31a266376582ee05c4d661ad4b` | Existing implementation history makes a duplicate rename inappropriate | None | NO-GO | Historical PR #428 and related work | Do not resurrect without maintainer request |
| 18 | [Jupyter Notebook #7020](https://github.com/jupyter/notebook/issues/7020) | Open; current discussion identifies shared JupyterLab OutputArea and multiple volunteers | Jupyter governance; AI policy not verified | `1fab26550e1cb59f30e16876c0dc9c3003af5eeb` | Reproduced conceptually on Notebook 7/JupyterLab versions reported in thread; fix belongs in shared package, not this checkout | None | Conditional GO | No Notebook PR; likely redirect to JupyterLab | Obtain maintainer routing before patching |
| 19 | [nbconvert #976](https://github.com/jupyter/nbconvert/issues/976) | Open; active PR #2274 | Jupyter governance; AI policy not verified | `3793bf8574408dc6c38266b8c9a80be015285386` | Duplicate LaTeX spacing work | None | NO-GO | PR #2274 active | Do not duplicate |
| 20 | [nbconvert #931](https://github.com/jupyter/nbconvert/issues/931) | Open; prior PR #2343 closed with matching fix | Jupyter governance; AI policy not verified | `3793bf8574408dc6c38266b8c9a80be015285386` | Existing fix path means current issue requires triage, not duplicate patch | None | NO-GO | Prior matching PR | Verify whether issue can be closed; do not submit |
| 21 | [nbconvert #1316](https://github.com/jupyter/nbconvert/issues/1316) | Open; active PR #2331 and prior #2312 | Jupyter governance; AI policy not verified | `3793bf8574408dc6c38266b8c9a80be015285386` | Duplicate extracted-output filename work | None | NO-GO | Competing PR | Do not duplicate |
| 22 | [nbconvert #1164](https://github.com/jupyter/nbconvert/issues/1164) | Open; active PR #2279 | Jupyter governance; AI policy not verified | `3793bf8574408dc6c38266b8c9a80be015285386` | Duplicate support-file path fix | None | NO-GO | PR #2279 active | Do not duplicate |
| 23 | [MDN #35030](https://github.com/mdn/content/issues/35030) | Open; maintainer said proceed; contributor proposed an exhaustive but maintainability-sensitive doc change | MDN contribution rules; maintainer asks AI-assisted text to be in contributor’s own words; no slop or proxy interaction | `1529219f77173c07df568b8aa55caab4ae1f3cce` | No patch prepared; needs browser/spec research and a maintainable scope | None | Conditional GO | Maintainer permission exists, but human-authored wording and scope review required | Prepare only after agreeing the table/list design |
| 24 | [MDN #46513](https://github.com/mdn/content/issues/46513) | Open; active PR #46748 | MDN rules and AI wording policy | `1529219f77173c07df568b8aa55caab4ae1f3cce` | Duplicate StaticRange documentation | None | NO-GO | PR #46748 active | Do not duplicate |
| 25 | [MDN #44021](https://github.com/mdn/content/issues/44021) | Open; active PR #46814 | MDN rules and AI wording policy | `1529219f77173c07df568b8aa55caab4ae1f3cce` | Duplicate nonce-caching documentation | None | NO-GO | PR #46814 active | Do not duplicate |
| 26 | [MDN #43255](https://github.com/mdn/content/issues/43255) | Open; active PRs #46872 and #46749 | MDN rules and AI wording policy | `1529219f77173c07df568b8aa55caab4ae1f3cce` | Duplicate storage partitioning documentation | None | NO-GO | Competing PRs | Do not duplicate |
| 27 | [Open edX #37720](https://github.com/openedx/edx-platform/issues/37720) | Open; part 1 PR #38414 already covers the three nonfunctional methods | Open edX contribution policy and review required; AI policy not verified | `68cc7a06d0e61e3d0609e0a23c63e076405d059a` | Current source confirms the target methods are absent/partly removed; no independent patch justified | None | NO-GO | PR #38414 active | Do not duplicate; monitor remaining parts |
| 28 | [Open edX #39029](https://github.com/openedx/edx-platform/issues/39029) | Open; active PR #39350 | Open edX contribution rules; AI policy not verified | `68cc7a06d0e61e3d0609e0a23c63e076405d059a` | Duplicate COPPA flag rename | None | NO-GO | PR #39350 active | Do not duplicate |
| 29 | [CPython #156233](https://github.com/python/cpython/issues/156233) | Open; multiple linked PRs #156475/#157177/#157386 and backports | CPython CLA, workflow and AI disclosure rules apply; competing work is extensive | `c76d734c1dbcce724cb570a541688406c28ad347` | Documentation corrections already split across active/closed PRs | None | NO-GO | Multiple competing PRs | Do not duplicate |
| 30 | [webpack #19359](https://github.com/webpack/webpack/issues/19359) | Open; active cache-filter PR #21237 and prior fixes #21745/#23330 | Webpack contribution rules; AI policy not verified; cache correctness is high risk | `583696e2e7361af05e5155ad9b3b7a31308a6186` | Duplicate/advanced cache design already under review; no local patch | None | NO-GO | Active competing PR | Do not duplicate |

## Prepared contribution packages

### Pandas #72643 — conditional GO

Problem: `CSVFormatter._get_index_label_multiindex()` used `name or ""`, so a legitimate level name of integer `0` was serialized as a blank header cell.

Change:

- Use an explicit `name is None` check so false-y labels are preserved.
- Add a focused `GH#72643` regression test.
- Add the required v3.2.0 whatsnew entry.

Verification:

- Baseline installed pandas 2.2.3: header was `,1,2` for the reported fixture.
- Patched upstream source commit `1d841418aa9a00911453d938d73a8799b52e4f0c`: focused test file selection passed 9/9.
- Full `pandas/tests/io/formats/test_to_csv.py`: 165 passed, 10 skipped.
- `git diff --check`: passed.
- Pandas self-review context was fetched locally; no GitHub PR or comment was created.

Required before submission: an independent human review using Pandas’ `pandas-review` requirement, owner approval, and the project-required AI disclosure naming the tool/model. No external PR has been submitted.

### NumPy Financial #36 — conditional GO

Problem: maintainers requested a benchmark before considering scalar `pmt()` performance work.

Change: add an ASV `Pmt` benchmark covering zero and non-zero scalar rates, without changing library behavior.

Verification:

- Branch `phase8-numpy-financial-36`, commit `aca71e0ea4bd8277961930d2bc95d9f212704b3d`.
- Ruff check: passed.
- Python byte-compilation: passed.
- ASV environment discovery/run: not completed because ASV attempted a separate networked environment and the current checkout requires Python 3.13 while the available free runtime is Python 3.12.

This package is not submission-ready until ASV runs under a supported Python version and the repository’s current contribution expectations are confirmed.

## Explicit blockers and substitutions

- Pandas development is feasible within the free environment after using a local venv, source build, Ninja, and a venv-specific NumPy `pkg-config` path. The complete focused upstream test file ran successfully.
- Beancount’s missing `m4` is not a paid-service blocker: GNU m4 1.4.19 was compiled under `/tmp/phase8/m4-prefix`, and the current Beancount wheel then built successfully. The remaining blocker is semantic: maintainers have not accepted the include-order contract, so no patch was invented.
- NumPy Financial #58 and #166 are not fresh submission targets: #58 has active coverage work, while #166 has competing PRs #170 and #174.
- No external PRs, issue claims, maintainer contacts or Anthropic submissions were made.

## Open Finance Toolkit integrity

- Public main remains `6c42b8697c2257286b0616bc73dd92523182a4f8`.
- The toolkit source, documentation website and RC.3 prerelease were not modified by this phase’s external work.
- The verified toolkit baseline remains 107 tests; no new claim is made here without rerunning the project suite.
- No private commercial repository was accessed or modified.
- Expenditure: R0.

## Phase 9 validation update — 2026-12-06

### Pandas #72643

Current issue state remains open with the `Needs Triage` label. No issue-linked competing pull request was found, but two contributors have posted `take` comments. Pandas guidance says issues requiring triage or with another contributor assigned should not be claimed before maintainer direction.

The independent pandas-review verdict was **BLOCKED → NITS ONLY**. It found no correctness defect in commit `67f17f146fe39dc6c40ab3d6e78e0357aca5bd77`, confirmed the explicit `None` check, regression test and whatsnew entry, and confirmed no merge-base drift. The reviewer’s clone could not import the compiled extension, so its test execution was unavailable; the primary local source-built environment independently recorded 9 focused passes and 165 CSV tests passed / 10 skipped.

The package is therefore **not submission-ready** until a human contributor obtains maintainer triage/direction, performs the required human review, and supplies the exact Pandas AI disclosure. No external PR or issue comment was made.

Required disclosure content for a future submission:

> I used Codex (GPT-5.6, default reasoning effort) to assist with reproducing the issue, drafting the implementation, writing the regression test and preparing the documentation entry. I reviewed the complete diff and ran the focused and full `test_to_csv.py` test selections. The independent `pandas-review` verdict was `BLOCKED → NITS ONLY`; the remaining blocker is the issue’s `Needs Triage` state and contributor-interest comments, not a code finding. I did not use AI to speak for me in the issue or pull request.

This disclosure must be reviewed and submitted in the contributor’s own words; Codex does not claim that human review has occurred.

### NumPy Financial #36

This opportunity is now **superseded / duplicate**. Upstream PR [#160](https://github.com/numpy/numpy-financial/pull/160) adds scalar and array `pmt` benchmarks and has successful CI on supported Python 3.13, 3.14 and 3.15 environments. Our local benchmark commit `aca71e0ea4bd8277961930d2bc95d9f212704b3d` must not be submitted. Its local ASV run was not claimed as successful.

### Remaining five Phase 8 candidates

- JupyterLab #12178 now has competing active PRs #20759 and #18978: **NO-GO**.
- JupyterLab #16145 has active PR #15048 and prior related work: **NO-GO**.
- Jupyter Server #746 remains a security-sensitive maintainer-clarification item with no accepted implementation: **CONDITIONAL GO**, no patch.
- Jupyter Notebook #7020 still points to shared JupyterLab output code and has no actionable Notebook patch: **CONDITIONAL GO only after maintainer routing**, no patch.
- MDN #35030 remains open with maintainer permission in the thread but requires a human-agreed scope and human-authored discussion; **CONDITIONAL GO**, no patch.

### Internal integration

Internal PR #22 was merged after all hosted checks passed. Integrated main is now `1a0468b9db2104b6d746f5a17bb3239037b8a531`. The toolkit’s 107-test baseline, documentation website and RC.3 release were preserved.
