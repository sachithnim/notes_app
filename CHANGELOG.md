# Changelog

All notable changes to this project. From v1.3.0 on, entries are written by
[release-please](https://github.com/googleapis/release-please) from the
[Conventional Commits](https://www.conventionalcommits.org) on `main`.
The project follows [Semantic Versioning](https://semver.org).

## [1.8.1](https://github.com/sachithnim/notes_app/compare/v1.8.0...v1.8.1) (2026-12-14)


### Bug Fixes

* **frontend:** make the app name in the header go to the dashboard ([bd54ab5](https://github.com/sachithnim/notes_app/commit/bd54ab5d68b842ff4ff871a191abe41292ef136b))
* **frontend:** make the app name in the header go to the dashboard ([2451e28](https://github.com/sachithnim/notes_app/commit/2451e28d092819973991951d82c82b84381c356e)), closes [#145](https://github.com/sachithnim/notes_app/issues/145)

## [1.8.0](https://github.com/sachithnim/notes_app/compare/v1.7.0...v1.8.0) (2026-12-14)


### Features

* **backend:** tell users when the AI is busy ([ab764d3](https://github.com/sachithnim/notes_app/commit/ab764d3a7f7865aa59018ff28bb8ee925649ed38)), closes [#140](https://github.com/sachithnim/notes_app/issues/140)
* **backend:** wait and retry once when Voyage AI is busy ([37170fe](https://github.com/sachithnim/notes_app/commit/37170fe1e2b07ed3ba7600fe228651d7cb8eb33a)), closes [#140](https://github.com/sachithnim/notes_app/issues/140)
* wait and retry when Voyage AI is busy ([687db38](https://github.com/sachithnim/notes_app/commit/687db3806521deae27184e6b11b450ed521ca333))

## [1.7.0](https://github.com/sachithnim/notes_app/compare/v1.6.0...v1.7.0) (2026-12-14)


### Features

* answer Ask my notes with Groq (free) instead of Claude ([ed0b407](https://github.com/sachithnim/notes_app/commit/ed0b40759c2d1bd891cfcb35f9be8fe9bb536605))
* **backend:** add a groq setting for the AI features ([9793e98](https://github.com/sachithnim/notes_app/commit/9793e98c9a22af9eda3a6c706766241134059f25)), closes [#135](https://github.com/sachithnim/notes_app/issues/135)
* **backend:** answer Ask my notes with Groq only ([09fc6f5](https://github.com/sachithnim/notes_app/commit/09fc6f5e89ef3b1b871ee40bf805d61707ddd4d6)), closes [#135](https://github.com/sachithnim/notes_app/issues/135)
* **backend:** ask Groq for an answer in strict JSON ([d0e00bb](https://github.com/sachithnim/notes_app/commit/d0e00bb07edcd9e38dad07bacc9bcdc809ac77a8)), closes [#135](https://github.com/sachithnim/notes_app/issues/135)
* **backend:** cite only notes that were sent to Groq ([31e57c4](https://github.com/sachithnim/notes_app/commit/31e57c462f915baa21821698883125836773e080)), closes [#135](https://github.com/sachithnim/notes_app/issues/135)
* **backend:** reject a cut-off or malformed Groq reply ([aa67024](https://github.com/sachithnim/notes_app/commit/aa670248ddeaba7d4a9f7031141d8802ac90fb8b)), closes [#135](https://github.com/sachithnim/notes_app/issues/135)
* **backend:** report Groq failures as AI unavailable ([4d08223](https://github.com/sachithnim/notes_app/commit/4d08223642ba98678490b643dd04a4b2178cf077)), closes [#135](https://github.com/sachithnim/notes_app/issues/135)
* **backend:** use Groq for answers when AI_PROVIDER=groq ([ee267af](https://github.com/sachithnim/notes_app/commit/ee267af012257758cdd3f472a138f85a65a7c732)), closes [#135](https://github.com/sachithnim/notes_app/issues/135)


### Bug Fixes

* **backend:** answer 503 when Claude has no credentials ([fb200d9](https://github.com/sachithnim/notes_app/commit/fb200d9a196aeb65598a94d2811252b6d3ac4dcb)), closes [#135](https://github.com/sachithnim/notes_app/issues/135)

## [1.6.0](https://github.com/sachithnim/notes_app/compare/v1.5.0...v1.6.0) (2026-12-13)


### Features

* ask your notes with AI, and related notes ([eaf8428](https://github.com/sachithnim/notes_app/commit/eaf84281c554aea6e5a74c22d646866687a38549))
* **backend:** add a fake embedder for tests ([8306a3e](https://github.com/sachithnim/notes_app/commit/8306a3e9b01374db46bbc6594d1cb92115ecee9d)), closes [#116](https://github.com/sachithnim/notes_app/issues/116)
* **backend:** add settings for the AI features ([cb766b0](https://github.com/sachithnim/notes_app/commit/cb766b0c00a86352bc9a5eaa52741a160ed4a687)), closes [#116](https://github.com/sachithnim/notes_app/issues/116)
* **backend:** answer questions from notes with Claude ([4b123a8](https://github.com/sachithnim/notes_app/commit/4b123a8b41d98295b0a4862aa36d10f9b52d8e85)), closes [#116](https://github.com/sachithnim/notes_app/issues/116)
* **backend:** ask a question about your notes ([060716d](https://github.com/sachithnim/notes_app/commit/060716d572e8490e6b1ca719c67d68dd0401fc9a)), closes [#116](https://github.com/sachithnim/notes_app/issues/116)
* **backend:** compare embeddings with cosine similarity ([56ff8e8](https://github.com/sachithnim/notes_app/commit/56ff8e8307c6c40bcb00d44208ef1f199af8eda9)), closes [#116](https://github.com/sachithnim/notes_app/issues/116)
* **backend:** embed new and changed notes when the AI needs them ([7ef96aa](https://github.com/sachithnim/notes_app/commit/7ef96aa7717667b8407b23a8f36fa06ea10c7fbf)), closes [#116](https://github.com/sachithnim/notes_app/issues/116)
* **backend:** find notes related to a note ([058971e](https://github.com/sachithnim/notes_app/commit/058971eb986a7c89971033ca2e6ba5b4151fd793)), closes [#116](https://github.com/sachithnim/notes_app/issues/116)
* **backend:** get embeddings from Voyage AI ([2a8f2db](https://github.com/sachithnim/notes_app/commit/2a8f2db02ce4f841ea2f7ec0e8ce02bf8a7768d7)), closes [#116](https://github.com/sachithnim/notes_app/issues/116)
* **backend:** limit questions to the AI per user ([4e87f6f](https://github.com/sachithnim/notes_app/commit/4e87f6fc9518ff9b9bb27c8aa8cc0d3363479994)), closes [#116](https://github.com/sachithnim/notes_app/issues/116)
* **backend:** store an embedding on each note ([f8317dd](https://github.com/sachithnim/notes_app/commit/f8317ddf6a6f2807a302a560d7f226d1465f0c3d)), closes [#116](https://github.com/sachithnim/notes_app/issues/116)
* **backend:** tell the app whether AI is set up ([2477552](https://github.com/sachithnim/notes_app/commit/247755258b06ffbadba4afcab4b5919cd07f3298)), closes [#116](https://github.com/sachithnim/notes_app/issues/116)
* **backend:** turn a note into plain text for the AI ([afb42e9](https://github.com/sachithnim/notes_app/commit/afb42e9ce439f98a34dbd1044554ae15bbee7de9)), closes [#116](https://github.com/sachithnim/notes_app/issues/116)
* **frontend:** add a Related notes list ([bd40c60](https://github.com/sachithnim/notes_app/commit/bd40c602079b6926c3f576ccd374f8788df46e5b)), closes [#116](https://github.com/sachithnim/notes_app/issues/116)
* **frontend:** add an Ask my notes dialog ([d33f0ac](https://github.com/sachithnim/notes_app/commit/d33f0ac8c75dca69c93b918466734b071192e624)), closes [#116](https://github.com/sachithnim/notes_app/issues/116)
* **frontend:** ask your notes from the notes page ([2636bff](https://github.com/sachithnim/notes_app/commit/2636bff5ae50f6862ed3a0e7718fcef752935ed0)), closes [#116](https://github.com/sachithnim/notes_app/issues/116)
* **frontend:** show related notes in the note view ([07385a1](https://github.com/sachithnim/notes_app/commit/07385a110ef897a313e816f3df5819c4133d7b9c)), closes [#116](https://github.com/sachithnim/notes_app/issues/116)

## [1.5.0](https://github.com/sachithnim/notes_app/compare/v1.4.0...v1.5.0) (2026-12-13)


### Features

* **backend:** add deletedAt and a 30-day TTL index to notes ([46147d2](https://github.com/sachithnim/notes_app/commit/46147d2a923ab63b6df81b5a8970f7357a34a946)), closes [#115](https://github.com/sachithnim/notes_app/issues/115)
* **backend:** delete notes from Trash for good ([e1957f6](https://github.com/sachithnim/notes_app/commit/e1957f630611955c62e8df78b17abafff6a9e1de)), closes [#115](https://github.com/sachithnim/notes_app/issues/115)
* **backend:** don't change notes that are in Trash ([e58dfe6](https://github.com/sachithnim/notes_app/commit/e58dfe633347f25f2f3a8c976921c27a6d2c5e15)), closes [#115](https://github.com/sachithnim/notes_app/issues/115)
* **backend:** empty the Trash ([1d48bfb](https://github.com/sachithnim/notes_app/commit/1d48bfb560c108f606904814b9dc87d96bba16d1)), closes [#115](https://github.com/sachithnim/notes_app/issues/115)
* **backend:** leave notes in Trash out of lists and search ([aa1ecae](https://github.com/sachithnim/notes_app/commit/aa1ecae6bd0da34b6e1336676e735a5b34afdd83)), closes [#115](https://github.com/sachithnim/notes_app/issues/115)
* **backend:** list and search the Trash with ?trashed=true ([feecb6e](https://github.com/sachithnim/notes_app/commit/feecb6e3dbf33a3f4b886bc6f13e26282054c1df)), closes [#115](https://github.com/sachithnim/notes_app/issues/115)
* **backend:** move deleted notes to Trash instead of removing them ([cfc62d4](https://github.com/sachithnim/notes_app/commit/cfc62d483a402c97b3c35f62203b87f9b839e127)), closes [#115](https://github.com/sachithnim/notes_app/issues/115)
* **backend:** restore notes from Trash ([83ac65b](https://github.com/sachithnim/notes_app/commit/83ac65b1a45b1b1abb7aeb6571d1725484059182)), closes [#115](https://github.com/sachithnim/notes_app/issues/115)
* checklist notes ([4f23037](https://github.com/sachithnim/notes_app/commit/4f23037e9352628a3ad30c0ff229ebeb72462da1))
* **frontend:** add a Trash view with Restore and Delete forever ([e3547d2](https://github.com/sachithnim/notes_app/commit/e3547d27a966e95ab425cf90ea6828e8af844922)), closes [#115](https://github.com/sachithnim/notes_app/issues/115)
* **frontend:** empty the Trash in one go ([8310f79](https://github.com/sachithnim/notes_app/commit/8310f79374e778aaea96e99cdacbbedeb8f1c730)), closes [#115](https://github.com/sachithnim/notes_app/issues/115)
* **frontend:** let a toast offer an action such as Undo ([bf56ee9](https://github.com/sachithnim/notes_app/commit/bf56ee9a348bbb33d48fae110a1af9f59bc80226)), closes [#115](https://github.com/sachithnim/notes_app/issues/115)
* **frontend:** move deleted notes to Trash, with Undo ([e03cb95](https://github.com/sachithnim/notes_app/commit/e03cb95a4328119d95162f5fb831d2ef3a33fcf9)), closes [#115](https://github.com/sachithnim/notes_app/issues/115)
* **frontend:** say how long a note has left in Trash ([251d2a1](https://github.com/sachithnim/notes_app/commit/251d2a1c5a25f0770cd7642b3d58ec7e8368f371)), closes [#115](https://github.com/sachithnim/notes_app/issues/115)
* **frontend:** show a read-only checklist when there's no onToggle ([c69296d](https://github.com/sachithnim/notes_app/commit/c69296dbe555c857ed3b22e5d6292776b561ff9e)), closes [#115](https://github.com/sachithnim/notes_app/issues/115)
* **frontend:** show notes in Trash in the note view ([b297343](https://github.com/sachithnim/notes_app/commit/b297343747a1911aa9cc0e315e2400343405e40f)), closes [#115](https://github.com/sachithnim/notes_app/issues/115)
* **frontend:** show notes in Trash on cards ([561e15f](https://github.com/sachithnim/notes_app/commit/561e15f65316c5a143f75cc79d5331d3f7cf3fad)), closes [#115](https://github.com/sachithnim/notes_app/issues/115)
* Trash with restore, and Undo after deleting ([6b85835](https://github.com/sachithnim/notes_app/commit/6b858352864845e77b36994edbb613245b53116b))


### Bug Fixes

* **security:** resolve the open CodeQL alerts ([3616dba](https://github.com/sachithnim/notes_app/commit/3616dba4dcefd5128e9ebb272ed729d5c240086f))

## [1.4.0](https://github.com/sachithnim/notes_app/compare/v1.3.0...v1.4.0) (2026-12-12)


### Features

* **backend:** add a cross-site request check ([0557853](https://github.com/sachithnim/notes_app/commit/0557853038846a97ca6ea3941c82dc15c219aaa4))
* **backend:** add a graceful shutdown routine ([3ed92d8](https://github.com/sachithnim/notes_app/commit/3ed92d80852389b8dfd3ed403d8e5158c03c6c22))
* **backend:** add a pino logger that hides secrets ([908ea81](https://github.com/sachithnim/notes_app/commit/908ea81e2f8899db0c8ff9cc35973820c8fa28b0))
* **backend:** add LOG_LEVEL to the config ([11bed5d](https://github.com/sachithnim/notes_app/commit/11bed5d8890b0ca768c262aee77dde0966454144))
* **backend:** add request logging middleware ([fc6b6f2](https://github.com/sachithnim/notes_app/commit/fc6b6f2bf1ad193f30eb30262d263c692d976b67))
* **backend:** add SHUTDOWN_TIMEOUT_MS to the config ([974dd1b](https://github.com/sachithnim/notes_app/commit/974dd1b576f4f47782626541a4419f4bb384c40e))
* **backend:** block requests that change data from other websites ([53c57da](https://github.com/sachithnim/notes_app/commit/53c57da7d0f53ec94bca050ed69a3ea108ed37c8))
* **backend:** give every request an ID ([9725ccc](https://github.com/sachithnim/notes_app/commit/9725ccc504acc3ae6bb50bede6c3da65b7b10c72))
* **backend:** let the frontend read X-Request-Id across origins ([3bb76b5](https://github.com/sachithnim/notes_app/commit/3bb76b5ec5411841e46bdebf909173bcb6a096bc))
* **backend:** log crashes as fatal, then shut down with code 1 ([f7e1f03](https://github.com/sachithnim/notes_app/commit/f7e1f0336dc64d982721cda9129cef9844b8c088))
* **backend:** log every API request ([d8e138f](https://github.com/sachithnim/notes_app/commit/d8e138fe0c8e7f35d72b6a5c91b2cf3a3bf3fb66))
* **backend:** log security events with user IDs only ([8fb8897](https://github.com/sachithnim/notes_app/commit/8fb889788281c046bf5529f1e8542c46bde45a87))
* **backend:** log unexpected errors with their request ID ([2fe689d](https://github.com/sachithnim/notes_app/commit/2fe689de131ed92292b81d476a7b0255dd6eadb8))
* **backend:** rate-limit every API route ([992431c](https://github.com/sachithnim/notes_app/commit/992431ca5cdb6da58ed7173f99edc4b5da00bf5d))
* **backend:** report 503 from /health while shutting down ([e0c75b6](https://github.com/sachithnim/notes_app/commit/e0c75b6c5ad18b9b503299a6ffa5946326b64967))
* **backend:** serve interactive API docs at /docs ([4cb32ed](https://github.com/sachithnim/notes_app/commit/4cb32ed2cbdc10b38974815f1208ee1df02e8da8))
* **backend:** shut down gracefully on SIGTERM and SIGINT ([bdc855f](https://github.com/sachithnim/notes_app/commit/bdc855f4a5265acfd69973e00c86bf4c1a12daab))
* **backend:** structured logs, request IDs and graceful shutdown ([64ad32e](https://github.com/sachithnim/notes_app/commit/64ad32ee9e90a582166516a2df6bb823e9aa19b1))
* coverage reports, an error boundary and lazy-loaded pages ([6f45568](https://github.com/sachithnim/notes_app/commit/6f45568c8c062ffc12e062283617603b47b830f3))
* **docker:** send nginx's request ID to the API ([3e66eda](https://github.com/sachithnim/notes_app/commit/3e66eda2dd3598143718e580afe9f3e92769276f))
* **docker:** send security headers with the web app's pages ([4bddb02](https://github.com/sachithnim/notes_app/commit/4bddb02153ccf0a485f170dfa02845d437343cef))
* **frontend:** add a page loading indicator ([42e3a2b](https://github.com/sachithnim/notes_app/commit/42e3a2b4547c3c8741035b5ec05f9db1b7f7e78e))
* **frontend:** add an error boundary with a recovery screen ([9530cc7](https://github.com/sachithnim/notes_app/commit/9530cc7a6ca8e019b6e53a20e4b9841969bfaaf6))
* **frontend:** ask for a reload when a new version has been deployed ([02de908](https://github.com/sachithnim/notes_app/commit/02de908f85689578a409fdfae791c30b0eca4a30))
* **frontend:** show the recovery screen when any page crashes ([2d2e6e7](https://github.com/sachithnim/notes_app/commit/2d2e6e707b0e9242d909f242efc4d016920f665c))
* security hardening (CodeQL, audits, CSP, cross-site check) ([fb600df](https://github.com/sachithnim/notes_app/commit/fb600df0ea31ad3f0bab5190dacf414b6c0cf589))


### Bug Fixes

* **backend:** keep idle connections open longer than the proxy does ([84b0dd9](https://github.com/sachithnim/notes_app/commit/84b0dd9f9072957b1e392adb71bf8cf19bc017f6))
* **backend:** stop browsers and proxies from storing API responses ([f5726ee](https://github.com/sachithnim/notes_app/commit/f5726ee90740f8ebd60eb540b66ba4ae8c664a33))
* **docker:** make browsers check for a new index.html on every visit ([6b093d5](https://github.com/sachithnim/notes_app/commit/6b093d50f02c66c4d3e2eefc8a32729e1df3970c))
* **frontend:** clear messages when the server can't be reached ([8ed271c](https://github.com/sachithnim/notes_app/commit/8ed271c8cd195104ce26c827ddb9a20bdfb3c5d1))
* **frontend:** don't accept a sign-up name of only spaces ([5b2f07a](https://github.com/sachithnim/notes_app/commit/5b2f07a7505168966b22981d54ca56b2a6598979))
* **frontend:** say the server can't be reached when a request gets no response ([8abe4e7](https://github.com/sachithnim/notes_app/commit/8abe4e79a9f1e889d7ef53786c2e5c7570347bad))
* **frontend:** say the server is unavailable when a proxy answers for it ([db36f81](https://github.com/sachithnim/notes_app/commit/db36f816f72b564941ef95a83671ab8f1500b538))
* **frontend:** say when the server took too long to answer ([570a1d1](https://github.com/sachithnim/notes_app/commit/570a1d1b9c1c2df3d4c69bef8524485489e19972))


### Performance

* **frontend:** load each page's code only when it is opened ([3e3797c](https://github.com/sachithnim/notes_app/commit/3e3797c23580f81a020f1013b5ea7697212b3ff2))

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
