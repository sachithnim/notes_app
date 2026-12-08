// The login token lives in an httpOnly cookie that JavaScript can't read.
// To decide which pages to show without asking the server first, the app
// keeps a plain "logged in" hint here. It is not a secret and proves nothing:
// the server checks the cookie on every request, and a 401 clears the hint.
const SESSION_KEY = "notes.loggedIn";
// Where the token itself was stored before it moved into the cookie.
// Both functions below remove it, so an old token doesn't linger.
const LEGACY_TOKEN_KEY = "token";

export const markLoggedIn = () => {
  localStorage.setItem(SESSION_KEY, "1");
  localStorage.removeItem(LEGACY_TOKEN_KEY);
};

export const clearSession = () => {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(LEGACY_TOKEN_KEY);
};

export const isLoggedIn = () => localStorage.getItem(SESSION_KEY) === "1";
