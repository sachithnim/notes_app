// The login token lives in an httpOnly cookie that JavaScript can't read.
// To decide which pages to show without asking the server first, the app
// keeps a plain "logged in" hint here. It is not a secret and proves nothing:
// the server checks the cookie on every request, and a 401 clears the hint.
const SESSION_KEY = "notes.loggedIn";
// Where the token itself was stored before it moved into the cookie.
const LEGACY_TOKEN_KEY = "token";

export const markLoggedIn = () => localStorage.setItem(SESSION_KEY, "1");

export const clearSession = () => {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(LEGACY_TOKEN_KEY);
};

// Also true for the old stored token until every caller uses markLoggedIn.
export const isLoggedIn = () =>
  localStorage.getItem(SESSION_KEY) === "1" || Boolean(getToken());

// Old token storage, still used until every caller has moved to the cookie.
export const getToken = () => localStorage.getItem(LEGACY_TOKEN_KEY);
export const setToken = (token) =>
  localStorage.setItem(LEGACY_TOKEN_KEY, token);
export const clearToken = clearSession;
