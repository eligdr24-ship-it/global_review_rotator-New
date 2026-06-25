# global_review_rotator

A single-page **Global Review Rotator** dashboard: a Vite-built, vanilla-JS/CSS SaaS MVP for balancing review assignments across regions. State is held client-side and persisted to `localStorage` (key `global-review-rotator-assignments`); there is no backend, database, or auth.

## Cursor Cloud specific instructions

### Services
- **Single service:** the Vite dev server (static frontend). There is no backend/API/database to run.

### Run / build / test / lint
- Standard commands live in `package.json` `scripts`:
  - `npm run dev` — Vite dev server. It is configured with `--host 0.0.0.0`, so it listens on port `5173` and is reachable from outside the VM.
  - `npm run build` — production build to `dist/`.
  - `npm run preview` — serve the built `dist/` (also `--host 0.0.0.0`).
  - `npm test` — **aliases to `npm run build`**; there is no separate unit/integration test suite.
- There is **no lint script and no linter configured** in this repo.

### Non-obvious notes
- The actual application code currently lives on the `cursor/professional-responsive-ui-ebe4` branch; the `main` branch contains only `README.md`. The update script is written to be a no-op when no `package.json`/lockfile is present, so it is safe to run on `main`.
- Manual verification (hello-world): open the dev server, click **New assignment**, fill the modal (Market / Reviewer / Category / Priority / Due) and submit — the new row appears in the **Rotation queue** table and is saved to `localStorage`. Note the **Market** and **Due** fields use placeholder text that looks pre-filled; you must actually type values or browser form validation blocks submission.
