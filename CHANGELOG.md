# Changelog

All notable changes to this project. From v1.3.0 on, entries are written by
[release-please](https://github.com/googleapis/release-please) from the
[Conventional Commits](https://www.conventionalcommits.org) on `main`.
The project follows [Semantic Versioning](https://semver.org).

## 1.3.0

### ⚠ Breaking changes

* The login token is sent only in an httpOnly cookie. Sign-up and login no
  longer return `accessToken`, and the `Authorization: Bearer` header is no
  longer accepted. Everyone has to log in once more after upgrading. (#104)

### Features

* Notes load 20 at a time with a "Load more" button, and the API pages
  `get-all-notes` and `search-notes` with `?page=` and `?limit=` (#103)
* The login token lives in an httpOnly, SameSite=Lax cookie; the app reaches
  the API through `/api` on its own domain (#104)
* `POST /logout` and `POST /logout-all`; changing the password logs out other
  devices, and the profile page has "Log out on all devices" (#104)
* `AUTH_RATE_LIMIT` makes the login/sign-up limit configurable (#105)
* Automated releases with release-please (#78)

### Performance

* A notes index that matches the default list order, so pages are read from
  the index without sorting in memory (#103)

### Tests

* Playwright end-to-end tests in CI, including a 360 px phone (#105)

## 1.2.0

### Features

* Skeleton cards while notes load (#98)
* Dark mode with a System / Light / Dark toggle (#99)
* Keyboard shortcuts: `/` search, `N` new note, `?` list them (#100)
* Accessibility and mobile pass: focus ring, AA contrast, announced errors,
  layout down to 360 px, 44 px touch targets (#101)
* Profile page: change your name or password, or delete your account (#102)

## 1.1.0

### Features

* Confirm before deleting a note (#47)
* Click a tag to search for it (#53)
* `GET /health` for Docker and hosting platforms (#86)
* "Edited 5 minutes ago" on edited notes (#92)
* Click a note card to read the whole note (#93)
* Sort notes by newest, oldest, recently edited or title (#94)
* A background colour for each note (#95)
* Archive notes and restore them later (#96)
* Search as you type (#97)

### Bug fixes

* Reject over-long names and passwords at sign-up (#85)
* App name, favicon and a title for every page (#87)
* Avatar initials with extra spaces (#89)
* Keep a typed tag when the note is saved (#90)
* Keyboard-accessible search and password buttons (#91)

## 1.0.0

* First release: accounts with JWT and bcrypt, notes with tags, pinning and
  search, a React dashboard, Docker Compose, CI and Dependabot.
