# Gloopipelago

**Gloopipelago** is a living evolution observatory: a small spatial world where simple organisms and their environment can create legible evolutionary histories, while the same underlying world remains experimentally inspectable enough that surprising outcomes can be investigated rather than merely narrated.

> [!NOTE]
> **Where this lab actually stands (added 2026-12-05, documentation only).** `main` stops at the M3 contract, but the work did not. On 2026-09-10 the stack in PRs #11–#14 (M3 implementation, honest x40, M4a, M4b) got a machine pass and then failed the Owner's product test: the living model is too shallow. The stack stays open as donor infrastructure. The next step is a genome / embodiment redesign: it has a plan and a gap ledger on an unmerged branch, and no code yet. Read the addendum at the top of `docs/CURRENT_STATE.md` first.
>
> A field note from a later visit, with runnable probes, is in `evidence/field/2026-12-05-wall-heading/`.

## Current authority state

- **M0 — Freeze / Executable Oracle: PROMOTED.**
- **M1 — Maintained core + explicit RNG state + standalone browser delivery: COMPLETE / PROMOTED.**
- **B0 — Browser Surface Ownership Mirror: PROMOTED.**
- **M2a — Passive Lifecycle Witness: PROMOTED.**

The frozen historical V1 artifact is preserved exactly at `archive/v1/gloopipelago_single.html`.

Current live product build:

`node tools/build-standalone.mjs build`

The live build uses maintained `src/browser/*` + `src/core/v1-mirror.mjs`; the frozen archive is qualification/provenance, not the active product template.

Start with:

- `docs/CURRENT_STATE.md`
- `docs/POST_M1_BOUNDARY_REVIEW_2026-09-09.md`
- `evidence/m2a/M2A_QUALIFICATION_REPORT.md`
- `evidence/b0/B0_QUALIFICATION_REPORT.md`
- `evidence/m0/PROCESS_SEMANTICS_V1.md`

The living world is primary. Causal apparatus is enabling infrastructure; it must not become the product identity.
