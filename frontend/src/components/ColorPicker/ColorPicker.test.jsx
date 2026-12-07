import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ColorPicker from "./ColorPicker";

describe("ColorPicker", () => {
  it("offers every colour as a radio button in one group", () => {
    render(<ColorPicker value="default" onChange={() => {}} />);
    expect(screen.getByRole("group", { name: "COLOUR" })).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(8);
    expect(screen.getByRole("radio", { name: "Default" })).toBeChecked();
  });

  it("reports a clicked colour", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ColorPicker value="default" onChange={onChange} />);

    await user.click(screen.getByRole("radio", { name: "Yellow" }));
    expect(onChange).toHaveBeenCalledWith("yellow");
  });

  it("moves between colours with the arrow keys", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ColorPicker value="red" onChange={onChange} />);

    await user.tab();
    expect(screen.getByRole("radio", { name: "Red" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(onChange).toHaveBeenCalledWith("orange");
  });
});
