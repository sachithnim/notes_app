import { useEffect, useRef } from "react";

const isTypingTarget = (element) =>
  element instanceof HTMLElement &&
  (element.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(element.tagName));

// Off while typing, with Ctrl/Cmd/Alt held, or when disabled (a dialog).
const useKeyboardShortcuts = (shortcuts, enabled = true) => {
  // Newest handlers without re-adding the listener every render.
  const shortcutsRef = useRef(shortcuts);
  useEffect(() => {
    shortcutsRef.current = shortcuts;
  });

  useEffect(() => {
    if (!enabled) return undefined;

    const onKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.repeat || isTypingTarget(event.target)) return;

      const handler = shortcutsRef.current[event.key];
      if (handler) {
        event.preventDefault(); // e.g. don't type "/" into the box we focus
        handler(event);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enabled]);
};

export default useKeyboardShortcuts;
