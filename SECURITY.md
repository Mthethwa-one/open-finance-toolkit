# Security

Report suspected vulnerabilities privately through the repository’s [Security tab](https://github.com/Mthethwa-one/open-finance-toolkit/security) if private reporting is available. Otherwise arrange a private channel with a maintainer before sharing details. Do not post secrets, financial or personal records, or exploit details in public issues. A report should state the affected version, impact, and the minimum synthetic information needed to assess it. If a credential was exposed, revoke and rotate it; do not reproduce its value.

## Maintainer checks

- Review source changes, package manifests and lockfiles, CI changes and dependency updates before merge.
- Use clean installs and standard public GitHub-hosted runners. CI checks use a read-only token, no publishing credentials, and no privileged pull-request trigger.
- Review repository secret scanning and private-reporting settings separately; a workflow does not establish that they are enabled. Review actual findings, not just whether a tool is configured.
- Before release, independently verify the tagged commit, test results and packed file list. Keep package publication disabled by default.

This project is not production-certified or a statutory engine. Do not process real financial data without independent accounting, security and operational review.
