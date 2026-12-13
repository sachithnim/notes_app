import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ViewSwitch from "./ViewSwitch";

describe("ViewSwitch", () => {
  it("marks the active view and reports a change", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ViewSwitch value="notes" onChange={onChange} />);

    expect(screen.getByRole("button", { name: "Notes" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Archive" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );

    await user.click(screen.getByRole("button", { name: "Archive" }));
    expect(onChange).toHaveBeenCalledWith("archive");
    await user.click(screen.getByRole("button", { name: "Trash" }));
    expect(onChange).toHaveBeenCalledWith("trash");
  });
});
