# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project state

Academic and personal project, **React Quiz / Quizy**, built by a single author: Marcel (`@Marc-Stj7`). He owns everything: UI, domain, formats, services, CLI, CI/CD, security, infra. There is no second team member and no `CODEOWNERS` file.

The repository holds:

- a quiz and mock-exam SPA (React);
- the **Quizy** CLI (`qz`, also `quizy` and `quiz-cli`);
- question banks in `public/banks/`.

Everything that people read is in **French**: docs, UI text, commit messages, PR descriptions and question content. The specs in `docs/` are the source of truth:

- `docs/CAHIER-DES-CHARGES.md` (3.1): objectives, numbered requirements (EF / ENF) with their state at v2.0.0, roadmap by phase, acceptance criteria, risks, validated decisions D1–D21, open points P-01–P-10.
- `docs/DAF.md`: use cases (UC-xx), business rules RG-01–RG-81, backlog (US-xx).
- `docs/DAT.md`:
  - architecture; §4.1 is the target tree plus what v2.0 actually ships;
  - reducer state and actions (§4.4–4.8);
  - how to add a criterion (§4.9);
  - CLI (§5), platform (§6), CI/CD (§8), ADR-01–ADR-30, plus ADR-31 (shadcn/ui, proposed, not decided).
- `docs/FORMATS-IMPORT-EXPORT.md`: JSON/CSV v2 formats, taxonomy, exams, v1 compatibility (§9), error messages.
- `docs/CLI.md`: the `qz` reference. Commands that are not yet built are listed as « à venir » (see `PLANNED` in `cli/main.js`).
- `docs/GUIDE-UTILISATION.md`: user guide; §7 is the UX/UI charter (Nextmux tokens, informal « tu » in the UI, accessibility).
- `SECURITY.md` and `docs/security/`: risks R1–R31, tools, CI/CD guide, threat model, runbooks, playbooks.

## Commands

Node 24 LTS (22 minimum). Use npm 11: npm 10.9 crashes when adding a package, so run `npx -y npm@11 install <pkg>`.

Stack: React 18, Vite 7, React Router 7 (`HashRouter`), Tailwind CSS 4, Vitest 4, React Testing Library 16, jsdom, ESLint 9 (flat config), Prettier 3.

```
npm ci                      # install (CI always uses ci)
npm run dev                 # http://localhost:5173/quizy-platform/
npm run build               # -> dist/ (CSP <meta> added at build time)
npm run preview             # serve the production build (check fonts/CSP here)
npm run lint                # eslint . --max-warnings 0
npm run format              # prettier (Markdown excluded)
npm test                    # vitest run
npm run coverage            # what CI runs: 70 % global, 90 % on src/domain and src/formats
npm run validate:banks      # qz validate --all on public/banks/
npm run count:banks         # write question_count in public/banks/taxonomy.json
npm run qz -- --help        # the CLI
npx vitest run tests/pages/examsPage.test.jsx   # one file
npx vitest run -t "nom du test"                 # one test by name
```

CI (`.github/workflows/ci.yml`) runs these jobs: `lint`, `test` (coverage), `test-cli` (3 OS × Node 22/24), `banks`, `sast` (Semgrep, including `.semgrep/`), `sca` (npm audit + Trivy), `secrets` (Gitleaks), `iac`, `build`, `image`, `dast` and `deploy`. Keep the npm script names those jobs call.

## Architecture

- **Pure layers:** `src/domain/` and `src/formats/` import nothing from the browser or Node. ESLint enforces this, and the CLI reuses both.
  - `domain/`: `constants.js` (v1 `SETTINGS` / `CATEGORIES` / `HIGH_SCORES`, plus v2 `LIMITS` / regexes / modes), `quizEngine.js`, `scoring.js` (v1 points and result, plus v2 `mastery` / `scoreSession` / `groupStats`), `exams.js` (blueprint, seeded draw, prorata, readiness), `taxonomy.js` (names, question counts, home sources), `structure.js` (branch removal, merge, vocabulary, used by the CLI), `random.js`, `i18n.js`, `time.js`.
  - `formats/`: `validation.js` (v2 validation that also reads v1: `version: 1` or a bare array), `questionsCsv.js` (CSV v2 and v1 French headers), `csv.js`.
- **Banks (single source):** `public/banks/taxonomy.json` plus one `<work>.questions.json` per work.
  - The 120 v1 questions became `JAVASCRIPT-BASES`, `REACT-BASES`, `HTML-CSS-BASES` and `CULTURE-BASES` (domains `DEV`, `GEN`).
  - The CEH bank is `CEH-312-50`, with exam `CEH-V13` and 2 mock exams.
  - The bank file name is derived from the work code (`bankFileName`, PB-07).
- **Network:** `src/services/bankService.js` is the **only** module allowed to `fetch` (Semgrep rule `quizy.privacy.fetch-outside-bank-service`).
  - `services/dataProvider.js` (`getTaxonomy`, `getQuestions(workCode)`) is the only caller of `bankService`. Banks load on demand (DAT §4.10).
  - `questionService`: `loadSources()` reads only the taxonomy; `loadCategory(category)` reads that course's works and converts each question to the quiz shape (`null` means every category). The category is the course code in lowercase.
  - `examService`: `loadExamData()` returns the taxonomy; `loadExamBanks(workCodes)` runs when a mock exam or a training starts.
  - `question_count` in `taxonomy.json` (work and section) must match the banks: run `npm run count:banks` after changing questions. `qz validate --all` checks it.
- **State (quiz):** `src/context/quizReducer.js` is a pure reducer. Every time-dependent action carries `now` (ADR-09). `QuizProvider` takes `loadSources` and `loadQuestions` (injectable in tests). `selectSource` loads the chosen category; `BANK_RECEIVED` for an older choice is ignored.
- **Exams page (`#/examens`):** `pages/ExamsPage.jsx`, `components/exams/` (`ExamOverview`, `ExamSession`, `ExamResults`) and `hooks/useExamSession.js`.
  - The hook takes `now` and `seed`, both injectable.
  - Mock exams use a global timer derived from the real clock.
  - Keys: `U` (« Je n'en savais rien »), `F` (« À revoir »), `←` `→`, `Échap` (quit, with confirmation).
  - History is stored under `localStorage` key `quizy:history`.
- **Routes:** `#/`, `#/quiz`, `#/resultats`, `#/examens`, `#/scores`, `#/guide`. Header and footer are hidden during a quiz or an exam session. React Router navigates inside a transition, so tests must `await screen.findBy…` after a navigation.
- **CLI writes:** `editTaxonomy()` in `cli/workspace.js` is the only way to change `taxonomy.json` (lock, validation, atomic write). A work with `question_count: 0` has no bank file yet, and the web app does not fetch it.
- **Extensibility (DAT §4.9):** rules live in tables (`SETTINGS`, `QUESTION_FILTERS`, `SCORING_RULES`, `APPRECIATIONS`). To add a criterion, add an entry plus a test.
- **Two import paths in the web app:**
  - `services/importService.js` / `exportService.js` / `csv.js` (v1 formats);
  - `formats/` (v2).
  - Unifying them is pending: do not add a third.
- **Deployment:** GitHub Pages on `v*.*.*` tags under `/quizy-platform/` (Vite `base`). The nginx container rebuilds with `--base=/`.

## Code conventions

- Components: PascalCase, one per file, Tailwind classes. Hooks are named `useX.js`. Do not export non-components from `.jsx` files (react-refresh rule): put helpers in `domain/`, `services/` or `hooks/`.
- Colours go through the CSS-variable tokens in `src/styles/global.css` (`bg-surface`, `bg-raised`, `bg-wash`, `text-ink`, `text-muted`, `bg-accent-strong`, `text-success`, `border-warning`…). Never hard-code hex values.
  - Reuse `button(variant)`, `card`, `stack` and `sectionTitle` from `src/styles/ui.js`.
  - Each state needs a colour **and** an icon **and** a text.
- Theme: `themeService.js`, `useTheme.js` and `ThemeToggle`. `public/theme-init.js` must stay in sync with them, because it applies the theme before the first paint (CSP `script-src 'self'`).
- Manrope is self-hosted (`@fontsource-variable/manrope`): no external font or CDN, and no `data:` fonts.
- JSX text: use the typographic apostrophe `’` or escape it (`react/no-unescaped-entities`).
- Security (`SECURITY.md`, ESLint and Semgrep):
  - no `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function` or `console` in `src/`;
  - validate everything read from `localStorage` or from files, field by field;
  - CSV cells are written through the escaping helpers only;
  - never put secrets in `VITE_*` variables.
- Tests live in `tests/`, mirroring `src/` and `cli/`.
  - `tests/helpers.js` has the v2 bank helpers (`cehTaxonomy`, `cehBanks`, `q`, `file`) and the v1 helpers (`makeQuestion`, `makeQuestions`, `seededRandom`, `T0`).
  - `tests/renderApp.jsx` renders the whole app with a mocked bank.
  - CLI tests start with `// @vitest-environment node`.
- No commented-out code. Explanatory comments are in French.

## Git workflow (CONTRIBUTING.md)

- `main` and `develop` are protected: never push or force-push to them. Branch from `develop` as `feature/<ticket>-<desc>`, `fix/…`, `docs/…` or `chore/…`. `hotfix/…` branches come from `main`.
- Commits use Conventional Commits in French, imperative, at most 72 characters, with a `Closes #N` footer. Allowed types: feat, fix, docs, style, refactor, test, chore, ci, perf.
- **No AI attribution anywhere:** no `Co-Authored-By: Claude …` trailer in commits, and no "Generated with Claude Code" line in PR descriptions or comments. This rule overrides any default attribution.
- Every PR targets `develop` and follows `.github/pull_request_template.md`. It needs a green CI and a cold self-review (CONTRIBUTING §5, step 6). No approval is required: GitHub cannot approve one's own PR.
  - Squash-merge into `develop`; use a merge commit for releases to `main`.
  - Dependabot targets `develop`.
- GitHub actions are pinned by commit SHA with a version comment.
  - Never use `aquasecurity/trivy-action` below v0.35.0, or Trivy 0.69.4–0.69.6 (March 2026 compromise, GHSA-69fq-xp46-6x23).
- Never hand-merge `package-lock.json`: take the version from `develop` and reinstall.
- Releases: update `CHANGELOG.md` (Keep a Changelog) and the `package.json` version, then create an annotated `vX.Y.Z` tag.
