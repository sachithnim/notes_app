// A full page load clears all state from the old session. Its own module so
// tests can replace it: jsdom can't navigate.
export const goToLogin = () => {
  if (window.location.pathname !== "/login") {
    window.location.assign("/login");
  }
};
