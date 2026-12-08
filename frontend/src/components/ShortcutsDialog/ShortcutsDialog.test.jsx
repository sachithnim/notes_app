import { beforeAll, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Modal from "react-modal";
import ShortcutsDialog from "./ShortcutsDialog";
import { SHORTCUTS } from "./shortcuts";

beforeAll(() => Modal.setAppElement(document.createElement("div")));

describe("ShortcutsDialog", () => {
  it("lists every shortcut with its key", () => {
    render(<ShortcutsDialog isOpen onClose={() => {}} />);
    expect(
      screen.getByRole("dialog", { name: "Keyboard shortcuts" }),
    ).toBeInTheDocument();
    for (const { action } of SHORTCUTS) {
      expect(screen.getByText(action)).toBeInTheDocument();
    }
    expect(screen.getByText("N").tagName).toBe("KBD");
  });

  it("closes with the button and with Escape", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<ShortcutsDialog isOpen onClose={onClose} />);

    await user.click(screen.getByRole("button", { name: "Close" }));
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
