import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ChecklistItems from "./ChecklistItems";

const items = [
  { _id: "1", text: "Milk", done: true },
  { _id: "2", text: "Eggs", done: false },
  { _id: "3", text: "Bread", done: false },
];

describe("ChecklistItems", () => {
  it("lists unticked items first, with how many are done", () => {
    render(<ChecklistItems items={items} onToggle={() => {}} />);

    expect(
      screen
        .getAllByRole("checkbox")
        .map((box) => box.closest("label").textContent),
    ).toEqual(["Eggs", "Bread", "Milk"]);
    expect(screen.getByRole("checkbox", { name: "Milk" })).toBeChecked();
    expect(screen.getByText("1/3 done")).toBeInTheDocument();
  });

  it("ticks an item when its checkbox or text is clicked", async () => {
    const onToggle = vi.fn();
    render(<ChecklistItems items={items} onToggle={onToggle} />);

    await userEvent.click(screen.getByText("Eggs"));

    expect(onToggle).toHaveBeenCalledWith(items[1]);
  });

  it("shows only the first few when limited, and says how many are left", () => {
    render(<ChecklistItems items={items} onToggle={() => {}} limit={2} />);

    expect(screen.getAllByRole("checkbox")).toHaveLength(2);
    expect(screen.getByText("1/3 done · +1 more")).toBeInTheDocument();
  });

  it("keeps clicks from reaching the card underneath", async () => {
    const onCardClick = vi.fn();
    render(
      <div onClick={onCardClick}>
        <ChecklistItems items={items} onToggle={() => {}} />
      </div>,
    );

    await userEvent.click(screen.getByRole("checkbox", { name: "Eggs" }));

    expect(onCardClick).not.toHaveBeenCalled();
  });

  it("is read-only without onToggle", () => {
    render(<ChecklistItems items={items} />);

    for (const box of screen.getAllByRole("checkbox"))
      expect(box).toBeDisabled();
  });
});
