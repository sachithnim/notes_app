# Contributing

Thanks for helping improve Notes App! This project uses the **GitHub flow**.

## Workflow

1. **Open or pick an issue.** Issues labelled `good first issue` are a great start.
2. **Create a branch from the latest `main`:**
   ```bash
   git switch main && git pull
   git switch -c feat/short-description   # or fix/, docs/, chore/, refactor/, test/, ci/
   ```
3. **Commit small, focused changes** using [Conventional Commits](https://www.conventionalcommits.org/):
   ```
   feat(frontend): add dark mode toggle
   fix(backend): return 404 for unknown note ids
   docs: explain environment variables
   ```
   Add `!` after the type (`feat!:`) and a `BREAKING CHANGE:` footer for breaking changes.
   CI checks every commit of a pull request with commitlint. To check before
   pushing, run `npm install` once in the repo root, then
   `npx commitlint --from origin/main`.
   The type decides the next version: `fix` → patch, `feat` → minor,
   `!` / `BREAKING CHANGE` → major. `docs`, `test`, `ci`, `chore` and
   `refactor` don't make a release.
4. **Run the checks locally:**
   ```bash
   cd backend && npm run lint && npm test
   cd ../frontend && npm run lint && npm run format:check && npm test && npm run build
   ```
5. **Push and open a pull request.** Fill in the template and write `Closes #<issue>` so the issue closes on merge.
6. **CI must pass** and review comments must be resolved before merging.
   A ruleset on `main` ("Protect main", under Settings → Rules) enforces this:
   every change goes through a pull request, the CI, audit and CodeQL checks
   must pass, and `main` can't be force-pushed or deleted. Pushing straight
   to `main` is refused.
7. **Keep your branch up to date** with `git pull --rebase origin main` (or "Update branch" on GitHub).
8. **Merge with "Create a merge commit"**, not "Squash and merge". That keeps
   every commit on `main`, so release-please sees each `feat` and `fix`.
9. **Add `e2e` checks** when a change affects a whole flow: see the end-to-end
   section of the README.

## Releases

Releases are automated with [release-please](https://github.com/googleapis/release-please):

1. Every push to `main` updates one open **release PR**, titled something like
   `chore(main): release 1.4.0`. It bumps the version in `version.txt` and the
   `package.json` files and adds the new commits to `CHANGELOG.md`.
2. Merging that PR creates the `v1.4.0` tag and the GitHub Release with the same notes.

Nothing else to do by hand. To release later, leave the release PR open: it keeps
collecting changes.


The release pull request has no CI checks: GitHub doesn't start workflows
for pull requests that a workflow opened with its built-in token. It only
changes version numbers and the changelog, so merge it with the owner's
bypass ("Merge without waiting for requirements to be met").
## Code style

- Prettier formats the frontend: run `npm run format`
- ESLint must report no errors in either project
- New backend behaviour needs tests in `backend/tests/`
- New frontend behaviour needs tests next to the component (`Component.test.jsx`)
- CI fails if test coverage drops below the minimums (backend: `jest.coverageThreshold` in `package.json`; frontend: `test.coverage.thresholds` in `vite.config.js`). Run `npm run test:coverage` to check; each CI run shows the numbers on its summary page

## API changes

The API is described in [`backend/src/docs/openapi.yaml`](backend/src/docs/openapi.yaml)
(served at `/docs`). When you add or change a route, update it in the same PR:

- `tests/openapi.test.js` fails if a route is missing from the spec, or the spec lists one that doesn't exist
- `tests/openapi-contract.test.js` fails if a real response doesn't match the documented schema; add a request there for a new route

## Logging in the backend

- In a route handler, log with `req.log` (not `console.log`): it adds the request ID
- Use `securityEvent()` from `src/utils/security-log.js` for anything about accounts or sessions
- Never log emails, names, passwords, note contents or search terms; refer to users by ID
- Tests are silent; set `LOG_LEVEL=info npm test` to see the logs while debugging

## Reporting security issues

Please don't open a public issue for security problems. See [SECURITY.md](SECURITY.md) for how to report one privately.
