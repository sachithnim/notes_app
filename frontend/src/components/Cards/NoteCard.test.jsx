import { describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import NoteCard from "./NoteCard";

const renderCard = (props = {}) => {
  const handlers = {
    onEdit: vi.fn(),
    onDelete: vi.fn(),
    onPinNote: vi.fn(),
    onArchive: vi.fn(),
    onTagClick: vi.fn(),
    onOpen: vi.fn(),
    onToggleItem: vi.fn(),
    onRestore: vi.fn(),
    onDeleteForever: vi.fn(),
  };
  const { container } = render(
    <NoteCard
      title="Team meeting"
      date="2026-12-08T10:00:00Z"
      content="Q3 roadmap"
      tags={["work", "q3"]}
      isPinned={false}
      {...handlers}
      {...props}
    />,
  );
  return { ...handlers, card: container.firstChild };
};

describe("NoteCard", () => {
  it("is an article named by the note's title", () => {
    renderCard();
    expect(
      screen.getByRole("article", { name: "Team meeting" }),
    ).toBeInTheDocument();
  });

  it("shows the title, date, content and tags", () => {
    renderCard();
    expect(screen.getByText("Team meeting")).toBeInTheDocument();
    expect(screen.getByText("8 Dec 2026")).toBeInTheDocument();
    expect(screen.getByText("Q3 roadmap")).toBeInTheDocument();
    expect(screen.getByText("#work")).toBeInTheDocument();
    expect(screen.getByText("#q3")).toBeInTheDocument();
  });

  it("shows when a note was last edited (#27)", () => {
    renderCard({
      date: "2026-12-08T10:00:00Z",
      updatedDate: "2026-12-08T11:55:00Z",
      now: new Date("2026-12-08T12:00:00Z").getTime(),
    });
    const edited = screen.getByText("Edited 5 minutes ago");
    expect(edited.tagName).toBe("TIME");
    expect(edited).toHaveAttribute("dateTime", "2026-12-08T11:55:00Z");
    expect(edited.getAttribute("title")).toMatch(/^Edited 8 Dec 2026, /);
  });

  it("shows no edited time for a note that was never edited", () => {
    renderCard({
      date: "2026-12-08T10:00:00Z",
      updatedDate: "2026-12-08T10:00:00Z",
    });
    expect(screen.queryByText(/Edited/)).not.toBeInTheDocument();
  });

  it("uses the note's colour, and white for unknown colours (#29)", () => {
    expect(renderCard({ color: "yellow" }).card).toHaveClass("bg-yellow-50");
    cleanup();
    expect(renderCard({ color: "rainbow" }).card).toHaveClass("bg-white");
  });

  it("archives an active note without opening it (#31)", async () => {
    const user = userEvent.setup();
    const { onArchive, onOpen } = renderCard();
    await user.click(screen.getByRole("button", { name: "Archive note" }));
    expect(onArchive).toHaveBeenCalledOnce();
    expect(onOpen).not.toHaveBeenCalled();
  });

  it("offers Restore and no pin button for an archived note", async () => {
    const user = userEvent.setup();
    const { onArchive } = renderCard({ isArchived: true });

    expect(
      screen.queryByRole("button", { name: /pin note/i }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Restore note" }));
    expect(onArchive).toHaveBeenCalledOnce();
  });

  it("shows the full content, clamped to 3 lines by CSS", () => {
    const long = "word ".repeat(100).trim();
    renderCard({ content: long });
    expect(screen.getByText(long)).toHaveClass("line-clamp-3");
  });

  it("opens the note from the title button (keyboard users) (#70)", async () => {
    const user = userEvent.setup();
    const { onOpen } = renderCard();

    await user.tab();
    expect(screen.getByRole("button", { name: "Team meeting" })).toHaveFocus();
    await user.keyboard("{Enter}");

    expect(onOpen).toHaveBeenCalledOnce();
  });

  it("opens the note when the card itself is clicked", async () => {
    const user = userEvent.setup();
    const { onOpen } = renderCard();
    await user.click(screen.getByText("Q3 roadmap"));
    expect(onOpen).toHaveBeenCalledOnce();
  });

  it("labels the pin button by its current state", () => {
    renderCard({ isPinned: true });
    expect(
      screen.getByRole("button", { name: "Unpin note" }),
    ).toBeInTheDocument();
  });

  it("calls the matching handler for each button", async () => {
    const user = userEvent.setup();
    const handlers = renderCard();

    await user.click(screen.getByRole("button", { name: "Pin note" }));
    await user.click(screen.getByRole("button", { name: "Edit note" }));
    await user.click(screen.getByRole("button", { name: "Delete note" }));
    await user.click(
      screen.getByRole("button", { name: "Show notes tagged q3" }),
    );

    expect(handlers.onPinNote).toHaveBeenCalledOnce();
    expect(handlers.onEdit).toHaveBeenCalledOnce();
    expect(handlers.onDelete).toHaveBeenCalledOnce();
    expect(handlers.onTagClick).toHaveBeenCalledWith("q3");
    // The card's own buttons do their job without also opening the note.
    expect(handlers.onOpen).not.toHaveBeenCalled();
  });

  describe("checklist notes", () => {
    const items = Array.from({ length: 7 }, (_, i) => ({
      _id: `i${i}`,
      text: `Item ${i}`,
      done: i === 0,
    }));

    it("shows the first few items, unticked first, instead of content", () => {
      renderCard({ type: "checklist", items, content: "" });

      expect(screen.getAllByRole("checkbox")).toHaveLength(5);
      expect(screen.queryByRole("checkbox", { name: "Item 0" })).toBeNull();
      expect(screen.getByText("1/7 done · +2 more")).toBeInTheDocument();
    });

    it("ticks an item without opening the note", async () => {
      const { onToggleItem, onOpen } = renderCard({
        type: "checklist",
        items,
        content: "",
      });

      await userEvent.click(screen.getByRole("checkbox", { name: "Item 1" }));

      expect(onToggleItem).toHaveBeenCalledWith(items[1]);
      expect(onOpen).not.toHaveBeenCalled();
    });
  });

  describe("in Trash", () => {
    const inTrash = {
      deletedAt: "2026-12-08T10:00:00Z",
      now: new Date("2026-12-10T10:00:00Z").getTime(),
    };

    it("says when it was deleted and how long it has left", () => {
      renderCard(inTrash);

      expect(screen.getByText("Deleted 2 days ago")).toBeInTheDocument();
      expect(screen.getByText(/28 days left/)).toBeInTheDocument();
    });

    it("offers only Restore and Delete forever, without opening the note", async () => {
      const { onRestore, onDeleteForever, onOpen } = renderCard(inTrash);

      for (const name of [
        "Pin note",
        "Edit note",
        "Archive note",
        "Delete note",
      ]) {
        expect(screen.queryByRole("button", { name })).toBeNull();
      }
      await userEvent.click(
        screen.getByRole("button", { name: "Restore note" }),
      );
      await userEvent.click(
        screen.getByRole("button", { name: "Delete forever" }),
      );

      expect(onRestore).toHaveBeenCalledTimes(1);
      expect(onDeleteForever).toHaveBeenCalledTimes(1);
      expect(onOpen).not.toHaveBeenCalled();
    });

    it("shows a checklist that can't be ticked", () => {
      renderCard({
        ...inTrash,
        type: "checklist",
        items: [{ _id: "1", text: "Milk", done: false }],
      });

      expect(screen.getByRole("checkbox", { name: "Milk" })).toBeDisabled();
    });
  });
});
