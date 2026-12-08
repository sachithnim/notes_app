// Grey placeholder shaped like a NoteCard, shown while notes load so the
// layout doesn't jump when the real cards arrive. The pulse stops for people
// who turned on "reduce motion" in their system settings.
const Bar = ({ className }) => (
  <div className={`rounded-sm bg-slate-200 dark:bg-slate-700 ${className}`} />
);

const NoteCardSkeleton = () => (
  <div
    className="border rounded-sm p-4 bg-white dark:bg-slate-900 animate-pulse motion-reduce:animate-none"
    aria-hidden="true"
  >
    <Bar className="h-3.5 w-1/2" />
    <Bar className="h-2.5 w-1/4 mt-2" />
    <Bar className="h-2.5 w-full mt-4" />
    <Bar className="h-2.5 w-5/6 mt-2" />
    <div className="flex justify-between mt-4">
      <Bar className="h-2.5 w-12" />
      <Bar className="h-2.5 w-10" />
    </div>
  </div>
);

// A grid of placeholders, with a hidden status message for screen readers.
export const NotesLoading = ({ count = 6 }) => (
  <div aria-busy="true">
    <p role="status" className="sr-only">
      Loading notes…
    </p>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-14">
      {Array.from({ length: count }, (_, i) => (
        <NoteCardSkeleton key={i} />
      ))}
    </div>
  </div>
);

export default NoteCardSkeleton;
