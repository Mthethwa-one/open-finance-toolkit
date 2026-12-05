# Package reproducibility findings

The RC.3 source snapshot is reproducible within a fixed toolchain, but the historical hosted and local archive digests are not byte-identical across environments.

## Evidence

| Item | Local reproduction | Hosted RC.3 evidence |
|---|---|---|
| Source commit | `9fb536049c162824ebcc0c2a136e04b8fb0dfd17` | Same commit |
| Node/npm | Node `v24.22.3`, npm `11.19.1` | Node 22 and 24 matrix; npm archive metadata was not retained in the issue evidence |
| Platform | Linux x64 | Hosted Linux runners |
| Package files | 29 files; source manifest and file hashes stable | 29 files; package verification passed |
| Local archive digest | `1256a1742b3f83e311678a5a5ccedcc8c6b9de4c6388b04a9b6b83be20679256` | `68cd06d144ccd06e513e1e6939a0e8f35113767d28445952b45d4d9740524fb8` |

Two clean local builds produced the same local archive digest. The local tar entries were normalized by npm to mode `0600`, uid/gid `0/0` and timestamp `1985-10-26 08:15:00`. The hosted archive bytes and metadata were not retained, so the exact byte-level difference cannot be attributed to compression, ordering, permissions or timestamps with certainty.

The supported claim is therefore bounded reproducibility: identical input files produce identical packages within the same npm/toolchain environment. Cross-environment archive identity remains unverified. Do not compare the RC.3 archive with later documentation builds; README and documentation changes legitimately change package contents.
