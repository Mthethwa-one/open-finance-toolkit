# Pandas #72643 human-review handover

This document prepares a human contributor to review candidate commit `67f17f146fe39dc6c40ab3d6e78e0357aca5bd77`. No external issue comment or pull request has been submitted.

## Defect

Pandas `DataFrame.to_csv()` serialized MultiIndex level names with `name or ""`. Integer `0` is a valid label but is false-y in Python, so it was converted to an empty header cell. The reported fixture therefore lost the first level name during CSV output.

## Exact change

`pandas/io/formats/csvs.py:147`

```python
- return [name or "" for name in self.obj.index.names]
+ return ["" if name is None else name for name in self.obj.index.names]
```

Only `None` now means “unnamed”. Other false-y labels, including `0`, `False` and an empty string, are preserved. The empty-string case remains visually empty, as expected.

`pandas/tests/io/formats/test_to_csv.py:1191` adds `test_to_csv_multiindex_index_name_zero`, asserting the header `0,label,value` for a fictional two-row DataFrame.

`doc/source/whatsnew/v3.2.0.rst:456` records the user-visible fix under I/O bug fixes.

## Data-processing implications

This is a serialization-label correction, not an accounting calculation. It prevents a schema/index label from being silently lost when a MultiIndex is exported. It does not change row values, numeric precision, journal balances or financial meaning; downstream importers may still interpret CSV header labels as strings.

## Evidence

- Upstream source head used: `1d841418aa9a00911453d938d73a8799b52e4f0c`.
- Installed pandas 2.2.3 reproduced the old header `,1,2`.
- Patched source produced `0,label,value`.
- Focused selection: 9 passed.
- Full `pandas/tests/io/formats/test_to_csv.py`: 165 passed, 10 skipped.
- `git diff --check`: passed.
- Independent pandas-review verdict: `BLOCKED → NITS ONLY`; no code finding.

The independent review environment could not import its compiled Pandas extension, so its test execution was unavailable. The 9/165 results above came from the separate source-built local environment and should be reproduced by the human contributor before submission.

## Policy and remaining gates

Pandas requires disclosure of automated-tool use, full review of the result, no AI-written community interaction, and a `pandas-review` result of `LGTM` or `NITS ONLY`. The issue remains `Needs Triage` and has two contributor-interest comments, so maintainer direction must be obtained before claiming the issue. The human contributor must adapt the draft disclosure in the prepared PR description, perform the final review personally and obtain owner approval.

## Subsequent availability check — 2026-12-06

The [upstream issue #72643](https://github.com/pandas-dev/pandas/issues/72643) remains open and now has an assigned external contributor. The previous conditional submission recommendation is superseded: **NO-GO for submission while assigned**. Preserve the candidate for personal learning only. Do not claim the issue, open a competing PR, or generate community comments. If upstream circumstances change, a fresh availability and policy check is required. The historical test evidence above is retained; it does not count as an external contribution or acceptance.
