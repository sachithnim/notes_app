import { useEffect, useState } from "react";
import { LuCheck } from "react-icons/lu";
import { MdDeleteOutline, MdClose } from "react-icons/md";

const TOAST_DURATION_MS = 3000;
// A toast with a button (like Undo) stays longer, so there's time to use it.
const ACTION_TOAST_DURATION_MS = 6000;

// `action` is optional: { label, onClick } adds a button such as "Undo".
const Toast = ({ isShown, message, type, action, onClose }) => {
  // The timer waits while the pointer is over the toast or a button in it
  // has focus, so nobody loses the Undo button while reaching for it.
  const [isPaused, setIsPaused] = useState(false);
  const hasAction = Boolean(action);

  useEffect(() => {
    if (!isShown || isPaused) return undefined;
    const duration = hasAction ? ACTION_TOAST_DURATION_MS : TOAST_DURATION_MS;
    const timeoutId = setTimeout(onClose, duration);
    return () => clearTimeout(timeoutId);
  }, [isShown, isPaused, hasAction, message, onClose]);

  if (!isShown) return null;

  const isDelete = type === "delete";

  return (
    <div
      className="fixed top-20 right-6 z-50"
      role="status"
      aria-live="polite"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <div
        className={`min-w-52 bg-white dark:bg-slate-900 border shadow-2xl rounded-md after:w-[5px] after:h-full ${
          isDelete ? "after:bg-red-500" : "after:bg-green-500"
        } after:absolute after:left-0 after:top-0 after:rounded-l-lg relative overflow-hidden`}
      >
        <div className="flex items-center gap-3 py-2 px-4">
          <div
            className={`w-10 h-10 flex items-center justify-center rounded-full ${
              isDelete
                ? "bg-red-50 dark:bg-red-950/40"
                : "bg-green-50 dark:bg-green-950/40"
            }`}
          >
            {isDelete ? (
              <MdDeleteOutline className="text-xl text-red-500" />
            ) : (
              <LuCheck className="text-xl text-green-500" />
            )}
          </div>
          <p className="text-sm text-slate-800 dark:text-slate-200 flex-1">
            {message}
          </p>
          {action && (
            <button
              type="button"
              onClick={() => {
                action.onClick();
                onClose();
              }}
              className="touch-target text-sm font-medium text-primary hover:underline px-1"
            >
              {action.label}
            </button>
          )}
          <button
            onClick={onClose}
            aria-label="Dismiss notification"
            className="touch-target rounded-sm"
          >
            <MdClose className="text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Toast;
