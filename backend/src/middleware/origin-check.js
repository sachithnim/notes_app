// CSRF defence on top of the SameSite=Lax cookie. Requests without Origin or
// Sec-Fetch-Site come from non-browser clients, which carry no victim's cookie.

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

// Behind nginx, Host is passed through and X-Forwarded-Proto gives the protocol.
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
