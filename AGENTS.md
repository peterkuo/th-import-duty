# AGENTS — `th-import-duty`

- Primary Model: `M10` (L1) · `TH` (`Asia/Bangkok`, `2026-01-01`–`2026-12-31`).
- Read [docs/LAW-SPEC.md](docs/LAW-SPEC.md) and [docs/HANDOFF.md](docs/HANDOFF.md) before modifying any calculation logic.
- All monetary arithmetic must remain exact `BigInt` Thai satang (`THB 1.00 = 100n`) and basis points (`1% = 100n bps`) in `tools/calculator-kit/descriptor.json`, `calc-descriptor.js`, and `calc.js`.
- Run `node tools/verify.mjs` and `node C:\projects\webApp\webapp-kit\tools\verify-calc-app.mjs th-import-duty --smoke --require-law-spec` after every change.
