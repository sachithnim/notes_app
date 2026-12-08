import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LoadMoreButton from "./LoadMoreButton";

describe("LoadMoreButton", () => {
  it("says how many notes are left and loads on click", async () => {
    const onClick = vi.fn();
    render(
      <LoadMoreButton remaining={37} isLoading={false} onClick={onClick} />,
    );

    await userEvent.click(
      screen.getByRole("button", { name: "Load more (37 more)" }),
    );

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("can't be clicked again while loading", () => {
    render(<LoadMoreButton remaining={37} isLoading onClick={() => {}} />);

    const button = screen.getByRole("button", { name: "Loading..." });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
  });
});
