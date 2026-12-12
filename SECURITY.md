# Security policy

## Supported versions

Only the latest release gets security fixes. See the
[releases](https://github.com/sachithnim/notes_app/releases) for the current one.

## Reporting a vulnerability

**Please don't open a public issue.** A public report shows everyone how to
attack the app before it is fixed.

Report it privately instead:
[open a private security advisory](https://github.com/sachithnim/notes_app/security/advisories/new)
(Security tab → "Report a vulnerability"). Only the maintainer can see it.

Please include:

- what an attacker could do, and which part of the app is affected
- the steps or a request that shows the problem
- the version or commit you tested

## What happens next

- You'll get a reply within 7 days.
- Once the problem is confirmed, a fix is made in a private branch and released.
- You'll be credited in the advisory and the release notes, unless you'd rather not be.

## Scope

In scope: the API in `backend/`, the web app in `frontend/`, and the Docker
and CI configuration in this repository.

Out of scope: denial of service by sending large amounts of traffic, missing
best-practice headers without a working attack, and reports produced only
by automated scanners without a demonstrated impact.
