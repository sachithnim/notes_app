// Commit messages follow Conventional Commits (type(scope): subject), because
// release-please builds the version number and the changelog from them.
// Checked in CI for every commit of a pull request.
export default {
  extends: ["@commitlint/config-conventional"],
  rules: {
    // Long lines in the body are fine: URLs, and Dependabot's release notes.
    "body-max-line-length": [0],
    "footer-max-line-length": [0],
  },
};
