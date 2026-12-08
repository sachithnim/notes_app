// Below the note grid while more notes can be loaded.
const LoadMoreButton = ({ remaining, isLoading, onClick }) => (
  <div className="flex justify-center mt-6">
    <button
      type="button"
      onClick={onClick}
      disabled={isLoading}
      aria-busy={isLoading}
      className="touch-target text-sm px-5 py-2 rounded-md border bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60"
    >
      {isLoading ? "Loading..." : `Load more (${remaining} more)`}
    </button>
  </div>
);

export default LoadMoreButton;
