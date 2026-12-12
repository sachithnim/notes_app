// A full page load to /login, unless already there. A full load (not a
// React Router navigation) clears every piece of state from the old session.
// In its own module so tests can replace it: jsdom can't navigate.
export const goToLogin = () => {
  if (window.location.pathname !== "/login") {
    window.location.assign("/login");
  }
};
