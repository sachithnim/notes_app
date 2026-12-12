import { describe, expect, it } from "vitest";
import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ChecklistEditor from "./ChecklistEditor";

// A parent that keeps the items in state, like the note editor does, and
// records the latest list for the assertions.
let latest;
const Harness = ({ initial }) => {
  const [items, setItems] = useState(initial);
  const handleChange = (next) => {
    latest = next;
    setItems(next);
  };
  return <ChecklistEditor items={items} onChange={handleChange} />;
};

const setup = (texts = ["Milk", "Eggs"]) => {
  const initial = texts.map((text, i) => ({ key: `k${i}`, text, done: false }));
  latest = initial;
  render(<Harness initial={initial} />);
  return userEvent.setup();
};

const texts = () => latest.map((item) => item.text);
const item = (n) => screen.getByRole("textbox", { name: `Item ${n}` });

describe("ChecklistEditor", () => {
  it("shows each item with its text", () => {
    setup();
    expect(item(1)).toHaveValue("Milk");
    expect(item(2)).toHaveValue("Eggs");
  });

  it("ticks an item", async () => {
    const user = setup();
    await user.click(screen.getByRole("checkbox", { name: "Item 2 done" }));
    expect(latest[1].done).toBe(true);
  });

  it("edits an item's text", async () => {
    const user = setup();
    await user.type(item(1), " (oat)");
    expect(texts()).toEqual(["Milk (oat)", "Eggs"]);
  });

  it("adds an item from the box below the list", async () => {
    const user = setup();
    await user.type(
      screen.getByRole("textbox", { name: "New item" }),
      "Bread{Enter}",
    );

    expect(texts()).toEqual(["Milk", "Eggs", "Bread"]);
    expect(screen.getByRole("textbox", { name: "New item" })).toHaveValue("");
  });

  it("ignores an empty new item", async () => {
    const user = setup();
    await user.type(
      screen.getByRole("textbox", { name: "New item" }),
      "   {Enter}",
    );
    expect(texts()).toEqual(["Milk", "Eggs"]);
  });

  it("adds an empty item below on Enter and moves the cursor there", async () => {
    const user = setup();
    await user.click(item(1));
    await user.keyboard("{Enter}");

    expect(texts()).toEqual(["Milk", "", "Eggs"]);
    expect(item(2)).toHaveFocus();
  });

  it("removes an empty item on Backspace and goes back to the one above", async () => {
    const user = setup(["Milk", "", "Eggs"]);
    await user.click(item(2));
    await user.keyboard("{Backspace}");

    expect(texts()).toEqual(["Milk", "Eggs"]);
    expect(item(1)).toHaveFocus();
  });

  it("moves items up and down, with the ends disabled", async () => {
    const user = setup(["A", "B", "C"]);

    expect(
      screen.getByRole("button", { name: "Move item 1 up" }),
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Move item 3 down" }),
    ).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Move item 3 up" }));
    expect(texts()).toEqual(["A", "C", "B"]);
    await user.click(screen.getByRole("button", { name: "Move item 1 down" }));
    expect(texts()).toEqual(["C", "A", "B"]);
  });

  it("removes an item", async () => {
    const user = setup();
    await user.click(screen.getByRole("button", { name: "Remove item 1" }));
    expect(texts()).toEqual(["Eggs"]);
  });

  it("stops offering new items at 100", () => {
    setup(Array.from({ length: 100 }, (_, i) => `Item ${i}`));
    expect(
      screen.queryByRole("textbox", { name: "New item" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText("A checklist can have up to 100 items."),
    ).toBeInTheDocument();
  });
});
