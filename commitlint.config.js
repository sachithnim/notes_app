// Commit messages follow Conventional Commits (type(scope): subject), because
// release-please builds the version number and the changelog from them.
// Checked in CI for every commit of a pull request.
export default {
  extends: ["@commitlint/config-conventional"],
};
