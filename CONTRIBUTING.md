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
7. **Keep your branch up to date** with `git pull --rebase origin main` (or "Update branch" on GitHub).

## Code style

- Prettier formats the frontend: run `npm run format`
- ESLint must report no errors in either project
- New backend behaviour needs tests in `backend/tests/`
- New frontend behaviour needs tests next to the component (`Component.test.jsx`)

## Reporting security issues

Please don't open a public issue for security problems; contact the maintainer directly.
