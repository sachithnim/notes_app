# Changelog

All notable changes to this project. From v1.3.0 on, entries are written by
[release-please](https://github.com/googleapis/release-please) from the
[Conventional Commits](https://www.conventionalcommits.org) on `main`.
The project follows [Semantic Versioning](https://semver.org).

## [2.0.0](https://github.com/sachithnim/notes_app/compare/v1.3.0...v2.0.0) (2026-12-08)


### ⚠ BREAKING CHANGES

* **backend:** sign-up and login no longer return accessToken, and the Authorization: Bearer header is no longer accepted. Clients use the cookie (with credentials). Everyone has to log in once more.
* **backend:** the API now needs a backend/.env file (see .env.example).

### Features

* archive notes and restore them later ([0546d33](https://github.com/sachithnim/notes_app/commit/0546d3348657492f4876431da267609aa45b5a0c))
* **backend:** add a /health endpoint ([ba6ca33](https://github.com/sachithnim/notes_app/commit/ba6ca335dc63e806a30917ff3f6d77e3b3167800))
* **backend:** add a /health endpoint and use it in Docker Compose ([186c77b](https://github.com/sachithnim/notes_app/commit/186c77b504813d47c49044591289803dcb5b6c98))
* **backend:** add a colour to notes ([e64a508](https://github.com/sachithnim/notes_app/commit/e64a508cce9c7cf9cb68490290fdd9f6775750d6))
* **backend:** add a COOKIE_SECURE setting ([d26212c](https://github.com/sachithnim/notes_app/commit/d26212ca109a209954c6fc1701b86de2af29ce9b))
* **backend:** add a parser for the page and limit query options ([8bff712](https://github.com/sachithnim/notes_app/commit/8bff7123a3a22f8f31db74034f414907d776d2b0))
* **backend:** add a token version to users ([34dd24e](https://github.com/sachithnim/notes_app/commit/34dd24e8ecc6a9bd87478604165d7e632f45fcc0))
* **backend:** add DELETE /me to delete the account and its notes ([5f35793](https://github.com/sachithnim/notes_app/commit/5f35793139ed456c8e4f04eb506a00584fd39a16))
* **backend:** add helmet, JSON body limit and auth rate limiting ([d84626a](https://github.com/sachithnim/notes_app/commit/d84626a9ce19ae90609e3ecc081db10f065b8d22))
* **backend:** add helpers that put the login token in a cookie ([e3b999c](https://github.com/sachithnim/notes_app/commit/e3b999c015c2882128032915d7890b5641ce14c5))
* **backend:** add login and get-user endpoints ([0e3891b](https://github.com/sachithnim/notes_app/commit/0e3891b57c61867018a1c48186aee19bdb176099))
* **backend:** add Note model ([255de5f](https://github.com/sachithnim/notes_app/commit/255de5f1132fbf825a14bc7c8c579ec41a89068f))
* **backend:** add notes CRUD, pin and search endpoints ([7924669](https://github.com/sachithnim/notes_app/commit/7924669db6584d0cfc4e629980a870ef9b298b55))
* **backend:** add PATCH /me to change the user's name ([b53e3f2](https://github.com/sachithnim/notes_app/commit/b53e3f224f27a6e4ea2ffc3605a6d62add8c089d))
* **backend:** add POST /logout to clear the login cookie ([50ac9c5](https://github.com/sachithnim/notes_app/commit/50ac9c5d2ac6baba90f42714d59a9cab5236cee6))
* **backend:** add POST /logout-all to log out on every device ([c4abd08](https://github.com/sachithnim/notes_app/commit/c4abd08fe6b6d6333c676301ffbcb66a78aac5aa))
* **backend:** add PUT /me/password to change the password ([b8b4bf2](https://github.com/sachithnim/notes_app/commit/b8b4bf286a9e43a8366eb3ad2d5cda5fd6ba686f))
* **backend:** allow credentialed CORS requests from CLIENT_URL only ([f32722a](https://github.com/sachithnim/notes_app/commit/f32722a906caa3e3690ecc2a574d3fd897de32c2))
* **backend:** archive and restore notes ([5e7a624](https://github.com/sachithnim/notes_app/commit/5e7a6245734cdcc79b0f6a49a8d7049e27421aa7))
* **backend:** clear the login cookie when the account is deleted ([4437e32](https://github.com/sachithnim/notes_app/commit/4437e32953492e311ad80d0e50df95288d2b12d1))
* **backend:** end other sessions when the password changes ([a570720](https://github.com/sachithnim/notes_app/commit/a5707200f77691801fa9f5fa45dd7a2930970cbe))
* **backend:** load configuration from environment variables ([2bcd4b0](https://github.com/sachithnim/notes_app/commit/2bcd4b06f437004e4d64184f46679a463c8eef93))
* **backend:** make the auth rate limit configurable ([af7d5f2](https://github.com/sachithnim/notes_app/commit/af7d5f28af6259af9a06b21a562565d6c6af446d))
* **backend:** notes REST API with CRUD, pin and search ([285b2f7](https://github.com/sachithnim/notes_app/commit/285b2f7ca85c5b71bde2ea2a7e973dea2feae30e))
* **backend:** paginate get-all-notes ([0d9d961](https://github.com/sachithnim/notes_app/commit/0d9d961523bcd8c83e0de5a35684ccad86107529))
* **backend:** paginate search-notes the same way ([1f3ded2](https://github.com/sachithnim/notes_app/commit/1f3ded26166e4fdd6c2ce05f12a8abeb7501ae1d))
* **backend:** read the login token from the cookie ([b598a6c](https://github.com/sachithnim/notes_app/commit/b598a6c2209e02d875e9c7ca4af4a88233898d0b))
* **backend:** reject tokens from ended sessions ([3ec125b](https://github.com/sachithnim/notes_app/commit/3ec125baa7e2b0790f1b9bee77ad8300a04a9f64))
* **backend:** secure authentication with bcrypt, login and get-user ([883003c](https://github.com/sachithnim/notes_app/commit/883003cd45ef938225326c3b9bc8fd6ea105267c))
* **backend:** send the login token only in the httpOnly cookie ([94f0e18](https://github.com/sachithnim/notes_app/commit/94f0e18464eef09a73ad0ad5fad9b2dfd4c5b25b))
* **backend:** set the login cookie on sign-up and login ([3dd0420](https://github.com/sachithnim/notes_app/commit/3dd04204b97cb6673437ec2b096f615b1aeb2616))
* **backend:** sort notes with ?sort=newest|oldest|updated|title ([87becf4](https://github.com/sachithnim/notes_app/commit/87becf43ae0058029a3f93242aac991aba4c0778))
* **frontend:** accessibility and mobile pass ([d15972b](https://github.com/sachithnim/notes_app/commit/d15972b26a837e5055f7b4918e57f52d638fd151))
* **frontend:** add "Log out on all devices" to the profile page ([5fb331f](https://github.com/sachithnim/notes_app/commit/5fb331f7d2948d52c47ee73992755f8247c13102))
* **frontend:** add a "logged in" hint for the cookie login ([9ca1e3d](https://github.com/sachithnim/notes_app/commit/9ca1e3de6fc4a88b45c3a7cac813d864c9f35d58))
* **frontend:** add a /profile page ([36e894a](https://github.com/sachithnim/notes_app/commit/36e894a3859e397147d0a091ace74d981055818a))
* **frontend:** add a card component for the profile sections ([e761b36](https://github.com/sachithnim/notes_app/commit/e761b36fd5c7cf838d9a823cb0a3aecfc89f6150))
* **frontend:** add a keyboard shortcuts button to the navbar ([ff54041](https://github.com/sachithnim/notes_app/commit/ff54041614202dd33a685ee5bddd41c57f882dcc))
* **frontend:** add a keyboard shortcuts dialog ([0e69afd](https://github.com/sachithnim/notes_app/commit/0e69afdd9bdc70125eba2f17c565da62f05ef7b7))
* **frontend:** add a Load more button component ([c0592e7](https://github.com/sachithnim/notes_app/commit/c0592e7404b9a26fce8f290fd4e411850c0988ce))
* **frontend:** add a note count that shows "20 of 57" ([9d8d94d](https://github.com/sachithnim/notes_app/commit/9d8d94dd075883dfd6585fdc23c0bfe615ef22d1))
* **frontend:** add a touch-target utility for 44 px tap areas ([3f1fea9](https://github.com/sachithnim/notes_app/commit/3f1fea90d3e523e8cd7b1ec7c158b11f5851871f))
* **frontend:** add a useKeyboardShortcuts hook ([ad0f551](https://github.com/sachithnim/notes_app/commit/ad0f5515fa8529becddb0f01f0808a9ab99365ab))
* **frontend:** add Axios API client configured from VITE_API_URL ([1f6b18c](https://github.com/sachithnim/notes_app/commit/1f6b18c890091de63d27122d019ad3013fb16b05))
* **frontend:** add ConfirmDialog component ([3eeac80](https://github.com/sachithnim/notes_app/commit/3eeac809b69169e2931b300ac7b13a6fef450622))
* **frontend:** add helpers for loading notes page by page ([9f4b6e1](https://github.com/sachithnim/notes_app/commit/9f4b6e1207cdce501403af5e6106f1eebfc7ff30))
* **frontend:** add Toast and EmptyCard components ([8dce48a](https://github.com/sachithnim/notes_app/commit/8dce48a74235189749b6fadd9410800c13fbeceb))
* **frontend:** announce login errors to screen readers ([16ab4ee](https://github.com/sachithnim/notes_app/commit/16ab4ee1ccf13a6583271c5707a3434a59504321))
* **frontend:** announce note editor errors to screen readers ([8b05398](https://github.com/sachithnim/notes_app/commit/8b053987cf7497803bea0298333d8733698522de))
* **frontend:** announce sign-up errors to screen readers ([6dc9cb6](https://github.com/sachithnim/notes_app/commit/6dc9cb6c192aae36a550b43bf62b07094340c05e))
* **frontend:** API client, env config and protected routes ([da4f604](https://github.com/sachithnim/notes_app/commit/da4f6049bf01d94bc35da0ca51ff5bff18ae97cf))
* **frontend:** archive notes and restore them from the Archive view ([691bdb8](https://github.com/sachithnim/notes_app/commit/691bdb8ddcfcac66f0e390b159b7a2edcfb91aac))
* **frontend:** ask the server to clear the cookie on logout ([1f1ea07](https://github.com/sachithnim/notes_app/commit/1f1ea075e80cba9016ca874894a930f97cc8af9b))
* **frontend:** call the API through /api by default ([405616e](https://github.com/sachithnim/notes_app/commit/405616ea9d071032e9565c9e8f54df6397d5c184))
* **frontend:** choose how notes are sorted ([5ad4e10](https://github.com/sachithnim/notes_app/commit/5ad4e107d84fdc2a70a8f469b7539032ad64a239))
* **frontend:** click a note card to read the full note ([73007b7](https://github.com/sachithnim/notes_app/commit/73007b720827e2f0bb979b80e076cdf3b8ffe1d9))
* **frontend:** click a note card to read the full note ([61f6812](https://github.com/sachithnim/notes_app/commit/61f68129f5fe77102ac0a8deabcd0d3682a74b7c))
* **frontend:** click a tag to search for it ([84b3559](https://github.com/sachithnim/notes_app/commit/84b355933112aa1e791e0c3c87c366c1b80cd7ec))
* **frontend:** click a tag to search for it ([e280ae2](https://github.com/sachithnim/notes_app/commit/e280ae21a6db185c8257d6ccebdc2921910386b5))
* **frontend:** confirm before deleting a note ([f0fb77a](https://github.com/sachithnim/notes_app/commit/f0fb77accf036f6e3ce48a64beb0fd25a0d69890))
* **frontend:** confirm before deleting a note ([ec64788](https://github.com/sachithnim/notes_app/commit/ec647887f63230058bf253013197ff4cee491127))
* **frontend:** connect login and sign-up forms to the API ([b80cb54](https://github.com/sachithnim/notes_app/commit/b80cb5423d35eb7281d1ca7eeb9a0bf6f953d1d2))
* **frontend:** connect login and sign-up to the API ([bce7517](https://github.com/sachithnim/notes_app/commit/bce751746fad0f15df3388a4fed6d936c1ab25b2))
* **frontend:** dark mode ([81507fa](https://github.com/sachithnim/notes_app/commit/81507faa008c2386b37f3e5ab3a527dd53c892c0))
* **frontend:** dark mode with a System / Light / Dark toggle ([7e9a331](https://github.com/sachithnim/notes_app/commit/7e9a33167ff4a45850dc514ecefb3a285731ef06))
* **frontend:** give each page its own tab title ([efa52da](https://github.com/sachithnim/notes_app/commit/efa52daefa1b6adb38c02f2deff149891992ba27))
* **frontend:** keyboard shortcuts ([2bae035](https://github.com/sachithnim/notes_app/commit/2bae0356fd9f57c8c23ad55852548c336f4e3257))
* **frontend:** let ConfirmDialog disable its button while busy ([3f00d69](https://github.com/sachithnim/notes_app/commit/3f00d6972f0a887245a5172996fee6485b8edfde))
* **frontend:** let PasswordInput take an autoComplete hint ([6b6e6e6](https://github.com/sachithnim/notes_app/commit/6b6e6e604d5a580eee4df61c7e0b859f1d496fd0))
* **frontend:** let the search box be focused from outside ([bfba801](https://github.com/sachithnim/notes_app/commit/bfba80165838f9dfb310315c0b42767a11827794))
* **frontend:** let users change their name on the profile page ([d352a42](https://github.com/sachithnim/notes_app/commit/d352a427ba10b8873bee8d3fca270b3bf3eb34d8))
* **frontend:** let users change their password on the profile page ([2f6efc2](https://github.com/sachithnim/notes_app/commit/2f6efc2cdf155822dfef40edd4c38256a8e5fa56))
* **frontend:** let users delete their account from the profile page ([5d424fd](https://github.com/sachithnim/notes_app/commit/5d424fdd926b232cdcddd5e7ccc280b6e7ad5fa7))
* **frontend:** load more notes with a button below the list ([9b9cb12](https://github.com/sachithnim/notes_app/commit/9b9cb126fd24acfce2a2e500613eed057c7c4a61))
* **frontend:** load, add, edit, delete and pin notes on the dashboard ([02fa339](https://github.com/sachithnim/notes_app/commit/02fa3393b32636e573042e36b7c82b3a980121a0))
* **frontend:** log in with the cookie after signing up ([e385147](https://github.com/sachithnim/notes_app/commit/e38514745c754113f7ec6ae5ec5d727a5c6492de))
* **frontend:** log in with the cookie on the login page ([7b4d995](https://github.com/sachithnim/notes_app/commit/7b4d9950aab7d664e905ffe17085e41e793e86dd))
* **frontend:** mark each note card as an article named by its title ([edc4af6](https://github.com/sachithnim/notes_app/commit/edc4af60214ca5eb85204624200092961507c9b6))
* **frontend:** notes dashboard with add, edit, delete and pin ([70d60a3](https://github.com/sachithnim/notes_app/commit/70d60a3e5797cd52ebef7496747decd25074c87d))
* **frontend:** open the profile page from the navbar avatar ([c651848](https://github.com/sachithnim/notes_app/commit/c651848f2ff97db43a8e78c9d592dc6b849ba7ee))
* **frontend:** pick a background colour for each note ([120e19f](https://github.com/sachithnim/notes_app/commit/120e19f969a0ca324e7354d3c0c9136b83e4b621))
* **frontend:** protect the dashboard and add a 404 page ([abbb195](https://github.com/sachithnim/notes_app/commit/abbb195cabf23d7fbcf91f367ec2bb7eea263860))
* **frontend:** proxy /api to the API in the Vite dev server ([15d1277](https://github.com/sachithnim/notes_app/commit/15d127760d38cbc35c3bb54a4a8e5f5c8fa1d0d2))
* **frontend:** search as you type ([b6564bd](https://github.com/sachithnim/notes_app/commit/b6564bdc5bab74d431e6f52e4e2048a81bfd668f))
* **frontend:** search as you type ([d018935](https://github.com/sachithnim/notes_app/commit/d018935950d642da38f5c9b5883bb70aef823073))
* **frontend:** search notes from the dashboard ([a7ce409](https://github.com/sachithnim/notes_app/commit/a7ce409c796afdd29a5f05d7f857ef1a343df2fd))
* **frontend:** search notes from the navbar ([ebbc4ec](https://github.com/sachithnim/notes_app/commit/ebbc4ecf1547914805031329fda460cc66530a63))
* **frontend:** send the login cookie instead of an Authorization header ([aff67e2](https://github.com/sachithnim/notes_app/commit/aff67e20544605534fea73e622080a8905d0d62b))
* **frontend:** show "20 of 57 notes" when not every note is loaded ([9001ed6](https://github.com/sachithnim/notes_app/commit/9001ed64600e8a807a29f7172b681d8e35695148))
* **frontend:** show a focus ring on every interactive element ([5cfbe1c](https://github.com/sachithnim/notes_app/commit/5cfbe1ce3dd874ffdfaba6a9784ad4d0b80c8f07))
* **frontend:** show formatted date and tag list on NoteCard ([baec7cb](https://github.com/sachithnim/notes_app/commit/baec7cb25fb4e3fc86d20fc123b1fb97fb5a8515))
* **frontend:** show skeleton cards while notes load ([6d3d774](https://github.com/sachithnim/notes_app/commit/6d3d774a48db01292dc68efe8f9daaa9bc3832de))
* **frontend:** show the logged-in user and clear the session on logout ([0968a8d](https://github.com/sachithnim/notes_app/commit/0968a8da2df568abe84e56562236e8902f2a7e3c))
* **frontend:** show the navbar search box only on pages that search ([e2eb7ce](https://github.com/sachithnim/notes_app/commit/e2eb7ce433b07aecd8a668cb60909e092b6da4b4))
* **frontend:** show when a note was last edited ([fb20176](https://github.com/sachithnim/notes_app/commit/fb201760f8ad0b54f19021770d3884d58ecec42d))
* **frontend:** skeleton cards while notes load ([9da50c8](https://github.com/sachithnim/notes_app/commit/9da50c862fd316cde3a97c8cf14b8cf8b866f242))
* **frontend:** tell users that a password change logs out other devices ([2099194](https://github.com/sachithnim/notes_app/commit/2099194b0ee308cdb417c6baed02806160927f2b))
* **frontend:** trigger search with Enter or the search icon, clear with Esc ([0cf2521](https://github.com/sachithnim/notes_app/commit/0cf252139c518f0fdec6097c246da7c18589c150))
* **frontend:** wire up the / N ? shortcuts on the dashboard ([3335cb9](https://github.com/sachithnim/notes_app/commit/3335cb98b148886963fc5153a6844d7284b547d3))
* note background colours ([c1de3f6](https://github.com/sachithnim/notes_app/commit/c1de3f6aea06d494855db92eb262361a4d99f811))
* paginate notes with a Load more button ([ed67e0b](https://github.com/sachithnim/notes_app/commit/ed67e0bc10297fc0261e1ad430ac9d4024f33424))
* profile page (change name, change password, delete account) ([a52a158](https://github.com/sachithnim/notes_app/commit/a52a15845b813979fca973ce54b29b85d925a3ee))
* show when a note was last edited ([b0be1d9](https://github.com/sachithnim/notes_app/commit/b0be1d99ecbb6bc938958ac1bb7190ef2483208d))
* sort notes (newest, oldest, recently edited, title A–Z) ([a3a1f6c](https://github.com/sachithnim/notes_app/commit/a3a1f6caf00e7438027f3508f77ecae5f9bb3422))


### Bug Fixes

* **backend:** apply npm audit fixes (path-to-regexp) ([45ac798](https://github.com/sachithnim/notes_app/commit/45ac79874da1dee826a65816147079c0a88b52ca))
* **backend:** don't change updatedOn when a note is pinned ([cd29571](https://github.com/sachithnim/notes_app/commit/cd29571fa6f50aaa77dd7a1511127244dd717011))
* **backend:** give new logins the user's current token version ([cd30d96](https://github.com/sachithnim/notes_app/commit/cd30d96780b9450323d66be1d01f053cd753838e))
* **backend:** hash passwords with bcrypt and hide them from responses ([c5c4e01](https://github.com/sachithnim/notes_app/commit/c5c4e01da9b1f8757a9d3c535f4c789c926014c2))
* **backend:** make trust proxy configurable for rate limiting ([4adf9c9](https://github.com/sachithnim/notes_app/commit/4adf9c9ace6bc98a4c324768cabec7794cdd5124))
* **backend:** move MongoDB credentials and secrets to environment variables ([832f3d5](https://github.com/sachithnim/notes_app/commit/832f3d55885b166ef12daa4a08efc3d3124cb732))
* **backend:** reject over-long names and passwords at sign-up ([704dceb](https://github.com/sachithnim/notes_app/commit/704dceb4d590a7811cca67609e5a8da43a675912))
* **backend:** remove hard-coded MongoDB credentials ([3f5fcd5](https://github.com/sachithnim/notes_app/commit/3f5fcd5b6bf5458de7caf1c24059801711b7a7a8))
* **frontend:** app name, favicon and a title for every page ([1b56fef](https://github.com/sachithnim/notes_app/commit/1b56fef7be7eb3ca1b232112386b2fd6cac469eb))
* **frontend:** avatar initials with extra spaces ([97d583e](https://github.com/sachithnim/notes_app/commit/97d583e6130b5e94941ff000c59ada180855eca2))
* **frontend:** call useNavigate so logout redirects to login ([4be04a6](https://github.com/sachithnim/notes_app/commit/4be04a64c42f54c83409a39f3e43e5cbcc657c10))
* **frontend:** connect the TAGS label to the tag field ([72aaae9](https://github.com/sachithnim/notes_app/commit/72aaae96a12d299794f424e41a05eda74943f6c7))
* **frontend:** correct misspelled Tailwind classes in NoteCard and TagInput ([ab2a408](https://github.com/sachithnim/notes_app/commit/ab2a408cd65270ad1f391ef8e05a3701facdb309))
* **frontend:** darken form labels to meet AA text contrast ([1723a26](https://github.com/sachithnim/notes_app/commit/1723a266a22ec4f2e325a8c619e736067329ce88))
* **frontend:** darken the close buttons in dialogs and toasts ([5f41bd3](https://github.com/sachithnim/notes_app/commit/5f41bd32eae26f9abfae7657054f8e77018b4bb8))
* **frontend:** darken the note card icons to meet contrast ([66f4c3e](https://github.com/sachithnim/notes_app/commit/66f4c3e1d5b1e0aaefb6f7f9bc26a32c7a5984a7))
* **frontend:** darken the show-password and search icons ([8d17b8d](https://github.com/sachithnim/notes_app/commit/8d17b8dfb410e96c0e6e1e226a448027c7a477fe))
* **frontend:** darken the unpinned icon in the note view ([388519f](https://github.com/sachithnim/notes_app/commit/388519fd14a12b18526c1db860ee69884ac8c98e))
* **frontend:** fit the login and sign-up forms on small screens ([bc0369f](https://github.com/sachithnim/notes_app/commit/bc0369f26f74357fd099e7cffb567dbb89da3f8e))
* **frontend:** give the login email field an accessible name ([7979a6c](https://github.com/sachithnim/notes_app/commit/7979a6c04cd03ba2562f78a064ac9cbc6ec3e171))
* **frontend:** give the sign-up name and email fields accessible names ([dc9b51e](https://github.com/sachithnim/notes_app/commit/dc9b51e64c304c8b165b4c17777a533ee0aa5c68))
* **frontend:** hide the user's name next to the avatar on phones ([2fcdf5d](https://github.com/sachithnim/notes_app/commit/2fcdf5deb0d84a16bba3aeddfedb9b84641369ff))
* **frontend:** ignore extra spaces when building avatar initials ([38014e3](https://github.com/sachithnim/notes_app/commit/38014e3a75ccf81dd7a7f16dd5f4072bfca32a00))
* **frontend:** keep a typed tag when the note is saved ([2f1a62a](https://github.com/sachithnim/notes_app/commit/2f1a62a78f7dfe994b294ccc6c6e5a6aab47535d))
* **frontend:** keep a typed tag when the note is saved ([f89b183](https://github.com/sachithnim/notes_app/commit/f89b18381d97759cc69e150886d2a3ac198f2007))
* **frontend:** keep pointer cursor on buttons after Tailwind v4 ([fedb66c](https://github.com/sachithnim/notes_app/commit/fedb66c7ee57516f2f6f7d1059805eddffc9018f))
* **frontend:** keep the loaded pages when the list refreshes after a change ([a979a6e](https://github.com/sachithnim/notes_app/commit/a979a6e82d2816614f46dfa84d05806cb3220eeb))
* **frontend:** keyboard-accessible search and password buttons ([e7d3bd2](https://github.com/sachithnim/notes_app/commit/e7d3bd2e5a350c8c7b567f2fded87f0d8f8c8b37))
* **frontend:** let password managers suggest a new password on sign-up ([c27bcda](https://github.com/sachithnim/notes_app/commit/c27bcdaad69fd1b7fc25ee0511c65da31ff4b922))
* **frontend:** limit name and password length in the sign-up form ([cdabc50](https://github.com/sachithnim/notes_app/commit/cdabc500cedea15092e622b42ce797c7b15146fe))
* **frontend:** link to /signup with the correct casing ([26f6fcd](https://github.com/sachithnim/notes_app/commit/26f6fcd2e927bcc60cce6747a76ba0e103853dc5))
* **frontend:** logout redirect and misspelled Tailwind classes ([251ddfa](https://github.com/sachithnim/notes_app/commit/251ddfaaab09fef87efa770626a7c4c8f9acdb14))
* **frontend:** make the add and remove tag buttons easier to tap ([b13e55c](https://github.com/sachithnim/notes_app/commit/b13e55c912cadd80a58e2f7cfcba49b9078115b7))
* **frontend:** make the close buttons on dialogs and toasts easier to tap ([77e4fc7](https://github.com/sachithnim/notes_app/commit/77e4fc75e823af55d35abf7e5afcf2ffab58a509))
* **frontend:** make the note card buttons easier to tap ([07235f0](https://github.com/sachithnim/notes_app/commit/07235f06da58174836facea6ec9e3e5f1ccb25a4))
* **frontend:** make the Notes/Archive switch easier to tap ([34b19b1](https://github.com/sachithnim/notes_app/commit/34b19b1431c92676eb4bad8c01cc9cd446a56604))
* **frontend:** make the search and clear buttons easier to tap ([ba07475](https://github.com/sachithnim/notes_app/commit/ba0747562813aac57f7c88a3ad0b127ddd71abc3))
* **frontend:** make the search and password-visibility icons keyboard buttons ([6415952](https://github.com/sachithnim/notes_app/commit/64159522c027eeaaeaf2e720f30a6e25f9223b9d))
* **frontend:** make the sort menu easier to tap ([9806bbd](https://github.com/sachithnim/notes_app/commit/9806bbdd9a80cf2e6ecc6c1a53fa34c42b01c0fb))
* **frontend:** make the tags on note cards easier to tap ([ef23c35](https://github.com/sachithnim/notes_app/commit/ef23c357ef8248a0698c01f0290ada3b727b740a))
* **frontend:** make the theme and logout buttons easier to tap ([63b28c5](https://github.com/sachithnim/notes_app/commit/63b28c58bd71202ce34c06fb823a1f7fc14979a5))
* **frontend:** mark the login password for password managers ([b50dadd](https://github.com/sachithnim/notes_app/commit/b50dadddd38800004bce7c78dad18474871acc3c))
* **frontend:** move the search box to its own row on phones ([ca85433](https://github.com/sachithnim/notes_app/commit/ca85433c428cf8f67744ca5604c8b980b9ac61a4))
* **frontend:** prevent duplicate tags and stray form submits in TagInput ([93520bc](https://github.com/sachithnim/notes_app/commit/93520bc3098810f241589dea8f0817b825aa0382))
* **frontend:** remove a token left in localStorage by older versions on login ([d2df5fd](https://github.com/sachithnim/notes_app/commit/d2df5fd4c768289d6d83a2152019eaf5e7fafc52))
* **frontend:** replace the Vite template title and favicon with the app's own ([255fa79](https://github.com/sachithnim/notes_app/commit/255fa7915e70ae1ac99d844c271f0e0bda7716e9))
* **frontend:** resolve all ESLint errors ([2474110](https://github.com/sachithnim/notes_app/commit/247411064ef3b7b206bebc7b1843ce953cf1daa9))
* **frontend:** reword the sign-up link on the login page ([bf87ed6](https://github.com/sachithnim/notes_app/commit/bf87ed68255eb6eae164ebb12fa4d8428b689ddd))
* **frontend:** set react-modal's app element once for every page ([f82e1a4](https://github.com/sachithnim/notes_app/commit/f82e1a411979b0686f8c31b8dc2e93229676b964))
* **frontend:** show focus on the note title, content and tag fields ([eb73b64](https://github.com/sachithnim/notes_app/commit/eb73b64f76fb290b64b6633cce4e8781b87cfc60))
* reject over-long names and passwords at sign-up ([e3d7eb0](https://github.com/sachithnim/notes_app/commit/e3d7eb029263a728bdc273e260d5166e5ea3c523))


### Performance

* **backend:** add _id to the notes index so paging needs no sort ([1656bc0](https://github.com/sachithnim/notes_app/commit/1656bc072587cf79175c685a862179903e1b367f))
* **backend:** index notes by user, pinned and creation date ([f2681ac](https://github.com/sachithnim/notes_app/commit/f2681ac5bbdbe407c2a99e8f6cf5d5779ebb9540))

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
