# Notes App

[![CI](https://github.com/sachithnim/notes_app/actions/workflows/ci.yml/badge.svg)](https://github.com/sachithnim/notes_app/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/sachithnim/notes_app)](https://github.com/sachithnim/notes_app/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A full-stack notes app: sign up, log in, then create, edit, pin, tag and search your notes and checklists.

| Layer    | Tech                                                    |
| -------- | ------------------------------------------------------- |
| Frontend | React 19, Vite 8, Tailwind CSS 4, React Router 7, Axios |
| Backend  | Node.js, Express 5, MongoDB (Mongoose 9), JWT, bcrypt   |
| Quality  | Jest, Supertest, mongodb-memory-server, Vitest, React Testing Library, Playwright, ESLint, Prettier, commitlint, GitHub Actions |
| DevOps   | Docker, Docker Compose, nginx, Dependabot, release-please |

What changed in each version: [CHANGELOG.md](CHANGELOG.md) and the [GitHub Releases](https://github.com/sachithnim/notes_app/releases).

## Features

- Sign up / log in with a JSON Web Token in an httpOnly cookie (page scripts
  can't read it); passwords hashed with bcrypt
- Changing your password logs out your other devices; "Log out on all devices" on the profile page
- Profile page: change your name or password, or delete your account and all its notes
- Create, edit and delete notes; click a card to read the whole note
- Checklists: tick items straight from the card ("2/5 done"), reorder them,
  and turn a text note into a checklist (one item per line) or back
- Tag notes, pin the important ones to the top and give each a background colour
- Archive notes you don't need right now, and restore them later
- Trash: deleting is instant, with Undo; deleted notes wait in Trash for 30
  days (restore, delete forever or empty Trash), then MongoDB removes them
- Ask my notes (optional AI): ask a question in plain words and get a short
  answer from your own notes, with links to the notes it used; each note also
  lists related notes. Uses Voyage AI with Groq (free) or Claude; off unless set up ([AI features](#ai-features))
- Search notes by title, content, checklist item or tag as you type (click a tag to search for it)
- Sort by newest, oldest, recently edited or title; the choice is remembered
- Notes load 20 at a time with a "Load more" button ("20 of 57 notes")
- "Edited 5 minutes ago" on every edited note
- Keyboard shortcuts: `/` search, `N` new note, `?` list all shortcuts
- Accessible: visible focus ring, labelled controls, errors read out by screen
  readers, focus kept in dialogs, WCAG AA contrast
- Works on phones down to 360 px wide, with 44 px tap targets on touch screens
- Light, dark or System theme, remembered between visits
- Toast notifications, empty states, loading skeletons, responsive layout
- A recovery screen instead of a blank page if something crashes, and a "new version available" prompt after a deploy
- Each page's code loads only when it's opened
- Security: httpOnly cookie, rate-limited auth routes, per-user data isolation, cross-site request blocking, a Content-Security-Policy, CodeQL scanning and dependency audits in CI ([SECURITY.md](SECURITY.md))
- Production-ready API: JSON logs with request IDs, security event logs, graceful shutdown
- Interactive API docs (OpenAPI 3.1 + Swagger UI), checked against the real API by contract tests

## Project structure

```
notes_app/
├── docker-compose.yml        # MongoDB + API + web, one command
├── backend/
│   ├── Dockerfile
│   ├── src/
│   │   ├── app.js            # Express app (imported by tests)
│   │   ├── server.js         # connects to MongoDB and starts listening
│   │   ├── config/           # environment variables
│   │   ├── controllers/      # request handlers
│   │   ├── middleware/       # JWT auth, errors, id validation
│   │   ├── models/           # Mongoose schemas
│   │   └── routes/
│   └── tests/                # Jest + Supertest
└── frontend/
    ├── Dockerfile            # build with Vite, serve with nginx
    ├── nginx/default.conf    # SPA routing + /api proxy
    └── src/
        ├── components/
        ├── pages/            # Home (dashboard), Login, SignUp, NotFound
        └── utils/            # Axios instance, auth helpers
```

## Getting started

### Quick start with Docker

The easiest way to run everything (MongoDB, API and frontend) is [Docker](https://docs.docker.com/get-docker/):

```bash
cp .env.example .env    # then set ACCESS_TOKEN_SECRET (the file shows how to generate one)
docker compose up --build
```

Open http://localhost:3000. Notes are stored in the `mongo-data` volume, so they survive restarts.

| Command                     | What it does                                    |
| --------------------------- | ----------------------------------------------- |
| `docker compose up --build` | Build the images and start all three containers |
| `docker compose up -d`      | Start in the background                         |
| `docker compose logs -f api` | Follow the API logs                            |
| `docker compose down`       | Stop and remove the containers (data is kept)   |
| `docker compose down -v`    | Also delete the database volume                 |

How it fits together: nginx in the `web` container serves the built React app and forwards `/api/*` to the `api` container, so the browser only talks to one origin. MongoDB is not exposed outside Docker. Set `WEB_PORT` in `.env` if port 3000 is taken.

### Run without Docker

#### Prerequisites

- Node.js 22 or newer (26 LTS recommended)
- A MongoDB database, either local or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

#### 1. Backend

```bash
cd backend
cp .env.example .env      # then fill in MONGODB_URI and ACCESS_TOKEN_SECRET
npm install
npm run dev               # http://localhost:8000
```

| Variable              | Required | Description                                   |
| --------------------- | -------- | --------------------------------------------- |
| `MONGODB_URI`         | yes      | MongoDB connection string                     |
| `ACCESS_TOKEN_SECRET` | yes      | Secret used to sign JWTs (long random string) |
| `JWT_EXPIRES_IN`      | no       | Token lifetime, default `7d`                  |
| `PORT`                | no       | Default `8000`                                |
| `CLIENT_URL`          | no       | Allowed CORS origin, default `http://localhost:5173` |
| `TRUST_PROXY`         | no       | Set to `1` behind a hosting proxy             |
| `COOKIE_SECURE`       | no       | HTTPS-only login cookie; default `true` when `NODE_ENV=production` |
| `AUTH_RATE_LIMIT`     | no       | Login/sign-up attempts per IP per 15 min, default `20` (raise only for tests) |
| `API_RATE_LIMIT`      | no       | All requests per IP per 15 min, default `1000` (raise only for tests) |
| `LOG_LEVEL`           | no       | `error`, `warn`, `info` (default), `debug` or `silent` |
| `SHUTDOWN_TIMEOUT_MS` | no       | On stop or deploy, how long requests get to finish, default `8000` |
| `KEEP_ALIVE_TIMEOUT_MS` | no     | Idle connection timeout, default `65000` (keep above the proxy's) |

#### 2. Frontend

```bash
cd frontend
cp .env.example .env.local   # only if the API is not on http://localhost:8000:
                             # set API_PROXY_TARGET (the dev server forwards /api there)
npm install
npm run dev                  # http://localhost:5173
```

### Scripts

| Where      | Command                | What it does                      |
| ---------- | ---------------------- | --------------------------------- |
| `backend`  | `npm run dev`          | API with auto-reload (nodemon)    |
| `backend`  | `npm test`             | Run the API tests                 |
| `backend`  | `npm run test:coverage` | Tests plus a coverage report (`coverage/lcov-report/index.html`) |
| `backend`  | `npm run lint`         | ESLint                            |
| `frontend` | `npm run dev`          | Vite dev server                   |
| `frontend` | `npm test`             | Run the component tests (Vitest)  |
| `frontend` | `npm run test:coverage` | Tests plus a coverage report      |
| `frontend` | `npm run build`        | Production build to `dist/`       |
| `frontend` | `npm run lint`         | ESLint                            |
| `frontend` | `npm run format`       | Format with Prettier              |
| `e2e`      | `npm test`             | End-to-end tests in a real browser (app must be running) |
| `e2e`      | `npm run report`       | Open the last HTML test report    |

### End-to-end tests

[Playwright](https://playwright.dev) drives a real Chromium through the main flows:
signing up, logging in and out, notes, checklists, Trash and Undo, search and tags, Ask my notes, pinning, archiving,
sorting, Load more, keyboard shortcuts, the theme and the profile page, plus a
360 px touch-screen phone. Every test signs up its own user.

```bash
AUTH_RATE_LIMIT=1000 API_RATE_LIMIT=100000 docker compose up --build --detach --wait   # start the app
cd e2e
npm install
npx playwright install chromium   # once: downloads the browser
npm test                          # against http://localhost:3000
```

To test another running copy, such as the Vite dev server, set `E2E_BASE_URL`
(for example `E2E_BASE_URL=http://localhost:5173 npm test`). The API needs raised
`AUTH_RATE_LIMIT` and `API_RATE_LIMIT` values, because the tests sign up more users than the default
limit allows. In CI the tests run on every pull request; when one fails, the
report and a trace (step-by-step DOM snapshots) are attached to the run.

## AI features

**Ask my notes** answers a question from your notes, and the note view lists
**Related notes**. Both are off until the server is given AI settings; while
off, their buttons are hidden and the rest of the app works the same.

How it works:

1. Each note is turned into an *embedding*: a list of 512 numbers that
   stands for its meaning ([Voyage AI](https://www.voyageai.com/), model
   `voyage-4-lite`). It's made the first time it's needed, stored on the note,
   and made again only after the note changes.
2. Related notes are the ones whose embeddings point the same way
   (cosine similarity), top 3 above a minimum score. Notes in Trash are skipped.
3. A question gets an embedding too. The 8 closest notes are sent to the
   answering model, which answers only from them and names the ones it used.
   If no note is close enough, the app says so without asking the model.

The answering model is your choice:

| `AI_PROVIDER` | Answers from | Cost |
| --- | --- | --- |
| `groq` | `openai/gpt-oss-120b` on [Groq](https://console.groq.com) | Free plan: 1,000 questions a day, no card |
| `claude` | Claude (`claude-opus-5-5`), with built-in citations | About one or two cents a question |
| `fake` | Predictable stand-ins, used by the automated tests | Free, no keys |
| `off` (default) | AI turned off | – |

### Setting it up

- **Voyage AI key (both):** in [MongoDB Atlas](https://cloud.mongodb.com), open
  **AI Models** and create a key. The first 200 million tokens are free,
  then `voyage-4-lite` costs $0.02 per million tokens.
- **Groq key (free):** sign up at [console.groq.com](https://console.groq.com)
  and create an API key. Groq says it doesn't keep requests by default or
  train on them.
- **Anthropic (Claude, paid):** create an API key in the
  [Claude Console](https://platform.claude.com) and set a monthly spend
  limit. For `npm run dev` on your own machine, `ant auth login` works
  instead of a key. If you use Claude Code and it warns that its own `/login`
  is expiring or has ended, run `/login` first: otherwise it can switch to the
  `ant auth login` sign-in and bill your Console account for the conversation.

Then add to `.env` (next to `docker-compose.yml`, or `backend/.env` for `npm run dev`):

```bash
AI_PROVIDER=groq        # or claude
VOYAGE_API_KEY=...
GROQ_API_KEY=...        # for groq
ANTHROPIC_API_KEY=...   # for claude
AI_RATE_LIMIT=20        # questions per user per hour (optional)
```

Never commit these keys; `.env` is git-ignored.

**Privacy:** with AI on, note text is sent to Voyage AI (for embeddings) and
to Groq or Anthropic (the notes picked for a question). Tell your users before
you turn it on. Notes are sent only when someone uses an AI feature.

## Logs and shutdown

The API writes one JSON object per log line ([pino](https://getpino.io)), so a
hosting log viewer can search and filter them. With `npm run dev` in a terminal
they are printed in colour instead.

- Every request gets an ID, sent back in the `X-Request-Id` header. A 500
  response includes it as `requestId`, so a bug report can be matched to the
  log line with the full error. Behind nginx, nginx's own ID is used.
- Request logs have the method, path, status and time. They leave out query
  strings (search terms), headers (the login cookie) and `/health` checks.
- Security events have an `event` field (`auth.login`, `auth.login_failed`,
  `auth.password_changed`, `account.deleted`, ...) and name users by ID only.

```bash
docker compose logs -f api                      # follow the logs
docker compose logs api | grep auth.login_failed  # find failed logins
```

On `SIGTERM` (sent on every stop and deploy) the API stops taking new
connections, lets requests finish (up to `SHUTDOWN_TIMEOUT_MS`), closes
MongoDB and exits. `/health` answers 503 meanwhile, so traffic goes elsewhere.
Crashes are logged as `fatal` and shut down the same way, with exit code 1.

## Security

| Layer | What protects it |
| --- | --- |
| Login | Passwords hashed with bcrypt; the JWT lives in an httpOnly, SameSite=Lax cookie that page scripts can't read; auth routes are rate-limited |
| Sessions | Changing the password or "Log out on all devices" ends every other session (a version number in the token) |
| Cross-site requests | Requests that change data are refused (403) when the browser says they came from another site |
| Pages | nginx sends a Content-Security-Policy (only the site's own scripts run), plus nosniff, frame and referrer headers |
| API | helmet headers, `Cache-Control: no-store`, a rate limit on every route, a 100 kB body limit, every note query limited to its owner |
| Code | CodeQL scans every PR and runs weekly; `npm audit` fails CI on high or critical advisories; Dependabot opens update PRs |
| Logs | No passwords, cookies, emails or search terms; security events name users by ID |

Found a vulnerability? Please report it privately; see [SECURITY.md](SECURITY.md).

## API

**Interactive docs:** http://localhost:3000/api/docs with Docker, or
http://localhost:8000/docs with `npm run dev`. Every route with its parameters,
request bodies and answers, and a **Try it out** button that sends real
requests (log in with `POST /login` first). The OpenAPI 3.1 spec itself is at
`/openapi.json` (source: [`backend/src/docs/openapi.yaml`](backend/src/docs/openapi.yaml)),
for client generators or Postman. Tests check that it lists every route and
that real responses match it.

Sign-up and login set an httpOnly `token` cookie; every other route except `/logout` and `/health` needs it. Send requests with credentials (`withCredentials` in Axios, `credentials: "include"` in fetch), or through the same origin as the app (`/api`).

| Method | Path                          | Body / query                         |
| ------ | ----------------------------- | ------------------------------------ |
| POST   | `/create-account`             | `{ fullName, email, password }`      |
| POST   | `/login`                      | `{ email, password }`                |
| GET    | `/health`                     | – (no login; 200 when MongoDB is up, 503 when not) |
| POST   | `/logout`                     | – (clears the cookie)                |
| POST   | `/logout-all`                 | – (ends every session of the user)   |
| GET    | `/get-user`                   | –                                    |
| PATCH  | `/me`                         | `{ fullName }`                       |
| PUT    | `/me/password`                | `{ currentPassword, newPassword }`   |
| DELETE | `/me`                         | `{ password }` (also deletes all your notes) |
| POST   | `/add-note`                   | `{ title, content, tags?, color? }`, or `{ title, type: "checklist", items, tags?, color? }` |
| PUT    | `/edit-note/:noteId`          | any of `{ title, content, type, items, tags, isPinned, color }` |
| GET    | `/get-all-notes`              | `?sort=newest\|oldest\|updated\|title&archived=true\|false&trashed=true\|false&page=1&limit=20` (all optional) |
| DELETE | `/delete-note/:noteId`        | – (moves the note to Trash)          |
| PUT    | `/restore-note/:noteId`       | – (takes it out of Trash, as it was) |
| DELETE | `/delete-note-forever/:noteId` | – (only for a note in Trash; permanent) |
| DELETE | `/empty-trash`                | – (deletes everything in Trash for good) |
| PUT    | `/update-note-pinned/:noteId` | `{ isPinned }`                       |
| PUT    | `/update-note-archived/:noteId` | `{ isArchived }` (archiving also unpins) |
| PUT    | `/update-note-item/:noteId/:itemId` | `{ done }` (ticks one checklist item) |
| GET    | `/search-notes`               | `?query=text` plus optional `sort`, `archived`, `trashed`, `page` and `limit` |
| GET    | `/ai/status`                  | – (`{ enabled }`: whether AI is set up) |
| GET    | `/related-notes/:noteId`      | – (up to 3 notes about the same thing) |
| POST   | `/ask-notes`                  | `{ question }` (up to 500 characters; answers `{ answer, notes }`) |

Both list routes return one page of notes (`limit` 1–100, default 20) plus `total`, `page`, `limit` and `hasMore`.

A note's `type` is `text` (it has `content`) or `checklist` (it has `items`,
1–100 of `{ text, done }`, each up to 500 characters). Changing `type` converts the note.

Notes in Trash (`deletedAt` set) are left out of lists and search unless
`trashed=true`, which lists the Trash, most recently deleted first. They can't be
edited, pinned, archived or ticked until restored. A MongoDB TTL index removes them
30 days after `deletedAt`.

`color` is one of `default`, `red`, `orange`, `yellow`, `green`, `blue`, `purple`, `pink`. Pinned notes always come first in every sort order.

Errors use the shape `{ "error": true, "message": "..." }` with a matching HTTP status (400, 401, 404, 409, 422, 429, 500, 503). The AI
routes answer 503 when AI is off or its services can't be reached, 422 when
Claude declines a question, and 429 after `AI_RATE_LIMIT` questions in an hour.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
