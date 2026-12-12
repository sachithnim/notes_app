// A second defence against cross-site request forgery (CSRF), on top of the
// SameSite=Lax login cookie. Requests that change data must come from the
// app itself. Browsers send an Origin header with them (and Sec-Fetch-Site),
// which a page on another site can't fake.
//
// Requests without either header come from non-browser clients (curl, the
// tests, health checks). They carry no victim's cookie, so they pass.

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

// The origin this request was sent to, e.g. http://localhost:3000 behind
// nginx (Host is passed through; X-Forwarded-Proto gives the protocol).
const ownOrigin = (req) => `${req.protocol}://${req.get('host')}`;

function createOriginCheck(allowedOrigins) {
  const allowed = new Set(allowedOrigins);

  return function originCheck(req, res, next) {
    if (SAFE_METHODS.has(req.method)) return next();

    const origin = req.get('Origin');
    const fetchSite = req.get('Sec-Fetch-Site');
    const fromAnotherSite = origin
      ? !allowed.has(origin) && origin !== ownOrigin(req)
      : fetchSite === 'cross-site';

    if (!fromAnotherSite) return next();

    req.log?.warn(
      { event: 'security.cross_site_blocked', origin: origin ?? null, fetchSite: fetchSite ?? null },
      'Blocked a cross-site request'
    );
    return res
      .status(403)
      .json({ error: true, message: 'This request came from another website and was blocked' });
  };
}

module.exports = { createOriginCheck };
