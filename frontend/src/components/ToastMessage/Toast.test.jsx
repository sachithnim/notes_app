import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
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
  });
});
