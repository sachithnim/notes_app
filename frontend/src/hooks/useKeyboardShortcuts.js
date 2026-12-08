import { useEffect, useRef } from "react";

// True when the user is typing somewhere, so "n" or "/" must stay normal text.
const isTypingTarget = (element) =>
  element instanceof HTMLElement &&
  (element.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(element.tagName));

// Global single-key shortcuts, e.g. { "/": focusSearch, n: newNote }.
// They don't fire while typing in a field, with Ctrl/Cmd/Alt held (so browser
// shortcuts like Cmd+N keep working), or when `enabled` is false (a dialog is open).
const useKeyboardShortcuts = (shortcuts, enabled = true) => {
  // Always use the newest handlers without re-adding the listener every render.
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
