import { describe, expect, it, vi } from "vitest";
import { render, renderHook } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import useKeyboardShortcuts from "./useKeyboardShortcuts";

describe("useKeyboardShortcuts", () => {
  it("runs the handler for a pressed key", async () => {
    const user = userEvent.setup();
    const onN = vi.fn();
    renderHook(() => useKeyboardShortcuts({ n: onN }));

    await user.keyboard("n");
    expect(onN).toHaveBeenCalledOnce();
  });

  it("ignores keys typed into a field", async () => {
    const user = userEvent.setup();
    const onN = vi.fn();
    const Field = () => {
      useKeyboardShortcuts({ n: onN });
      return <input aria-label="field" />;
    };
    const { getByLabelText } = render(<Field />);

    await user.click(getByLabelText("field"));
    await user.keyboard("n");
    expect(onN).not.toHaveBeenCalled();
    expect(getByLabelText("field")).toHaveValue("n");
  });

  it("leaves browser shortcuts like Cmd/Ctrl+N alone", async () => {
    const user = userEvent.setup();
    const onN = vi.fn();
    renderHook(() => useKeyboardShortcuts({ n: onN }));

    await user.keyboard("{Meta>}n{/Meta}{Control>}n{/Control}");
    expect(onN).not.toHaveBeenCalled();
  });

  it("does nothing while disabled, e.g. when a dialog is open", async () => {
    const user = userEvent.setup();
    const onN = vi.fn();
    const { rerender } = renderHook(
      ({ enabled }) => useKeyboardShortcuts({ n: onN }, enabled),
      { initialProps: { enabled: false } },
    );

    await user.keyboard("n");
    expect(onN).not.toHaveBeenCalled();

    rerender({ enabled: true });
    await user.keyboard("n");
    expect(onN).toHaveBeenCalledOnce();
  });

  it("handles shifted keys like ?", async () => {
    const user = userEvent.setup();
    const onHelp = vi.fn();
    renderHook(() => useKeyboardShortcuts({ "?": onHelp }));
    await user.keyboard("?");
    expect(onHelp).toHaveBeenCalledOnce();
  });
});
