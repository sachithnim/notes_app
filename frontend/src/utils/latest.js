// Guards against out-of-order responses. Typing "no" then "notes" sends two
// searches; if the "no" response arrives last, it must not replace the newer
// results.
//   const startRequest = createLatestGuard();
//   const isLatest = startRequest();      // when a request starts
//   ...await the response...
//   if (!isLatest()) return;              // a newer request started since
export const createLatestGuard = () => {
  let latestId = 0;
  return () => {
    const id = ++latestId;
    return () => id === latestId;
  };
};
