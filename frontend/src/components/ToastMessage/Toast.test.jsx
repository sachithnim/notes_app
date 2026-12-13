import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Toast from "./Toast";

describe("Toast", () => {
  it("renders nothing when hidden", () => {
    const { container } = render(
      <Toast isShown={false} message="Saved" onClose={() => {}} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("announces its message to screen readers", () => {
    render(<Toast isShown message="Note added" onClose={() => {}} />);
    expect(screen.getByRole("status")).toHaveTextContent("Note added");
  });

  it("closes when dismissed", async () => {
    const onClose = vi.fn();
    render(<Toast isShown message="Note added" onClose={onClose} />);

    await userEvent.click(
      screen.getByRole("button", { name: "Dismiss notification" }),
    );

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("shows an action button that runs once and closes the toast", async () => {
    const onClose = vi.fn();
    const onUndo = vi.fn();
    render(
      <Toast
        isShown
        message="Note moved to Trash"
        action={{ label: "Undo", onClick: onUndo }}
        onClose={onClose}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Undo" }));

    expect(onUndo).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  describe("timing", () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it("closes by itself after 3 seconds", () => {
      const onClose = vi.fn();
      render(<Toast isShown message="Note added" onClose={onClose} />);

      act(() => vi.advanceTimersByTime(2999));
      expect(onClose).not.toHaveBeenCalled();
      act(() => vi.advanceTimersByTime(1));
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("starts the 3 seconds again when the message changes", () => {
      const onClose = vi.fn();
      const { rerender } = render(
        <Toast isShown message="First" onClose={onClose} />,
      );

      act(() => vi.advanceTimersByTime(2000));
      rerender(<Toast isShown message="Second" onClose={onClose} />);
      act(() => vi.advanceTimersByTime(2000));

      expect(onClose).not.toHaveBeenCalled();
    });

    it("stays 6 seconds when it has an action", () => {
      const onClose = vi.fn();
      render(
        <Toast
          isShown
          message="Moved"
          action={{ label: "Undo", onClick: () => {} }}
          onClose={onClose}
        />,
      );

      act(() => vi.advanceTimersByTime(5999));
      expect(onClose).not.toHaveBeenCalled();
      act(() => vi.advanceTimersByTime(1));
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("waits while the pointer is on it or a button has focus", () => {
      const onClose = vi.fn();
      render(<Toast isShown message="Moved" onClose={onClose} />);
      const toast = screen.getByRole("status");

      fireEvent.mouseEnter(toast);
      act(() => vi.advanceTimersByTime(10000));
      expect(onClose).not.toHaveBeenCalled();

      fireEvent.mouseLeave(toast);
      act(() =>
        screen.getByRole("button", { name: "Dismiss notification" }).focus(),
      );
      act(() => vi.advanceTimersByTime(10000));
      expect(onClose).not.toHaveBeenCalled();

      act(() =>
        screen.getByRole("button", { name: "Dismiss notification" }).blur(),
      );
      act(() => vi.advanceTimersByTime(3000));
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });
});
