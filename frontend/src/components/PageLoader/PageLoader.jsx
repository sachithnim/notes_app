// Shown while a page's code downloads (see React.lazy in App.jsx).
// Waits a moment before appearing, so fast loads don't flash a spinner.
const PageLoader = () => (
  <div
    role="status"
    className="flex items-center justify-center h-screen animate-fade-in motion-reduce:animate-none"
  >
    <span
      aria-hidden="true"
      className="w-8 h-8 rounded-full border-4 border-slate-200 dark:border-slate-700 border-t-primary animate-spin"
    />
    <span className="sr-only">Loading…</span>
  </div>
);

export default PageLoader;
