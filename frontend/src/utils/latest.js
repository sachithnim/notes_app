// A slow reply to an older search must not replace a newer one's results.
export const createLatestGuard = () => {
  let latestId = 0;
  return () => {
    const id = ++latestId;
    return () => id === latestId;
  };
};
