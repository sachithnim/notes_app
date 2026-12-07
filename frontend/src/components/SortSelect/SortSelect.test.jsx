import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SortSelect from "./SortSelect";

describe("SortSelect", () => {
  it("shows every order and reports the chosen one", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<SortSelect value="newest" onChange={onChange} />);

    const select = screen.getByRole("combobox", { name: "Sort" });
    expect(select).toHaveValue("newest");
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual([
      "Newest first",
      "Oldest first",
      "Recently edited",
      "Title A–Z",
    ]);

    await user.selectOptions(select, "Title A–Z");
    expect(onChange).toHaveBeenCalledWith("title");
  });
});
