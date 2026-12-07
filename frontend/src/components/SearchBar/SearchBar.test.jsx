import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SearchBar from "./SearchBar";

const renderBar = (value = "") => {
  const props = {
    onChange: vi.fn(),
    handleSearch: vi.fn(),
    onClearSearch: vi.fn(),
  };
  render(<SearchBar value={value} {...props} />);
  return props;
};

describe("SearchBar", () => {
  it("searches and clears using only the keyboard (#83)", async () => {
    const user = userEvent.setup();
    const { handleSearch, onClearSearch } = renderBar("work");

    await user.tab(); // the search box
    await user.tab(); // the clear button
    expect(screen.getByRole("button", { name: "Clear search" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onClearSearch).toHaveBeenCalledOnce();

    await user.tab(); // the search button
    expect(screen.getByRole("button", { name: "Search" })).toHaveFocus();
    await user.keyboard(" ");
    expect(handleSearch).toHaveBeenCalledOnce();
  });

  it("hides the clear button when the box is empty", () => {
    renderBar("");
    expect(
      screen.queryByRole("button", { name: "Clear search" }),
    ).not.toBeInTheDocument();
  });

  it("searches on Enter and clears on Escape in the box", async () => {
    const user = userEvent.setup();
    const { handleSearch, onClearSearch } = renderBar("work");

    await user.click(screen.getByRole("textbox", { name: "Search notes" }));
    await user.keyboard("{Enter}");
    await user.keyboard("{Escape}");

    expect(handleSearch).toHaveBeenCalledOnce();
    expect(onClearSearch).toHaveBeenCalledOnce();
  });
});
