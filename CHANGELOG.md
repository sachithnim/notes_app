# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [1.0.0] - 2026-12-07

### Added
- Login, `get-user` and notes CRUD / pin / search API endpoints
- Frontend connected to the API: sign up, log in, dashboard, add/edit/delete/pin, search
- Protected routes, 404 page, toast notifications, empty states, responsive grid
- Backend test suite (Jest, Supertest, in-memory MongoDB)
- GitHub Actions CI, Dependabot, issue and PR templates, Prettier

### Changed
- Backend restructured into `src/` with routes, controllers and middleware
- Configuration read from environment variables (`backend/.env`)

### Fixed
- Passwords were stored in plain text; they are now hashed with bcrypt
- JWT contained the whole user document; it now holds only the user id
- `createdOn` default was the server start time for every user
- Logout button crashed; misspelled Tailwind classes in NoteCard

### Security
- Removed MongoDB credentials from source code
- helmet security headers, rate limiting on auth routes, CORS restricted to the client URL

[1.0.0]: https://github.com/sachithnim/notes_app/releases/tag/v1.0.0
