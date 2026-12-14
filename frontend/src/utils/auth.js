// The token is in an httpOnly cookie; this is only a "logged in" hint for
// routing. It proves nothing: the server checks the cookie every time.
const SESSION_KEY = "notes.loggedIn";
// Where the token was stored before it moved into the cookie.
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
