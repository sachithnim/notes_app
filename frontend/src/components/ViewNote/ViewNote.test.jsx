import { beforeAll, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Modal from "react-modal";
import axiosInstance from "../../utils/axiosInstance";
import ViewNote from "./ViewNote";

vi.mock("../../utils/axiosInstance", () => ({ default: { get: vi.fn() } }));

beforeAll(() => {
  Modal.setAppElement(document.createElement("div"));
});

const NOTE = {
  _id: "n1",
  title: "Team meeting",
  content:
    "Line one\nLine two that is much longer than sixty characters in total",
  tags: ["work"],
  isPinned: false,
  createdOn: "2026-12-08T10:00:00Z",
  updatedOn: "2026-12-08T11:00:00Z",
};

const renderView = (note = NOTE, props = {}) => {
  const handlers = {
    onClose: vi.fn(),
    onEdit: vi.fn(),
    onDelete: vi.fn(),
    onPin: vi.fn(),
    onArchive: vi.fn(),
    onTagClick: vi.fn(),
    onToggleItem: vi.fn(),
    onRestore: vi.fn(),
    onDeleteForever: vi.fn(),
  };
  render(
    <ViewNote
      note={note}
      now={new Date("2026-12-08T12:00:00Z").getTime()}
      {...handlers}
      {...props}
    />,
  );
  return handlers;
};

describe("ViewNote", () => {
  it("renders nothing without a note", () => {
    renderView(null);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("shows the whole note: title, full content, tags and dates", () => {
    renderView();
    expect(
      screen.getByRole("dialog", { name: "Team meeting" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Team meeting" })).toBeVisible();
    expect(
      screen.getByText(/Line two that is much longer/),
    ).toBeInTheDocument();
    expect(screen.getByText("8 Dec 2026")).toBeInTheDocument();
    expect(screen.getByText("1 hour ago")).toBeInTheDocument();
  });

  it("labels the pin button by the note's state", () => {
    renderView({ ...NOTE, isPinned: true });
    expect(screen.getByRole("button", { name: "Unpin" })).toBeInTheDocument();
  });

  it("calls the matching handler for each action", async () => {
    const user = userEvent.setup();
    const handlers = renderView();

    await user.click(screen.getByRole("button", { name: "Pin" }));
    await user.click(screen.getByRole("button", { name: "Edit" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));
    await user.click(
      screen.getByRole("button", { name: "Show notes tagged work" }),
    );
    await user.click(screen.getByRole("button", { name: "Close" }));

    expect(handlers.onPin).toHaveBeenCalledOnce();
    expect(handlers.onEdit).toHaveBeenCalledOnce();
    expect(handlers.onDelete).toHaveBeenCalledOnce();
    expect(handlers.onTagClick).toHaveBeenCalledWith("work");
    expect(handlers.onClose).toHaveBeenCalledOnce();
  });

  it("archives an active note", async () => {
    const user = userEvent.setup();
    const { onArchive } = renderView();
    await user.click(screen.getByRole("button", { name: "Archive" }));
    expect(onArchive).toHaveBeenCalledOnce();
  });

  it("shows Restore and hides Pin for an archived note", () => {
    renderView({ ...NOTE, isArchived: true });
    expect(screen.getByRole("button", { name: "Restore" })).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Pin" }),
    ).not.toBeInTheDocument();
  });

  it("closes on Escape", async () => {
    const user = userEvent.setup();
    const { onClose } = renderView();
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("shows every checklist item and ticks them", async () => {
    const items = Array.from({ length: 8 }, (_, i) => ({
      _id: `i${i}`,
      text: `Item ${i}`,
      done: false,
    }));
    const { onToggleItem } = renderView({
      ...NOTE,
      type: "checklist",
      content: "",
      items,
    });

    expect(screen.getAllByRole("checkbox")).toHaveLength(8);
    expect(screen.getByText("0/8 done")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("checkbox", { name: "Item 7" }));

    expect(onToggleItem).toHaveBeenCalledWith(items[7]);
  });

  it("offers only Restore and Delete forever for a note in Trash", async () => {
    const { onRestore, onDeleteForever } = renderView({
      ...NOTE,
      type: "checklist",
      content: "",
      items: [{ _id: "i1", text: "Milk", done: false }],
      deletedAt: "2026-12-08T11:30:00Z",
    });

    expect(screen.getByText(/In Trash: 29 days left/)).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Milk" })).toBeDisabled();
    for (const name of ["Pin", "Archive", "Edit", "Delete"]) {
      expect(screen.queryByRole("button", { name, exact: true })).toBeNull();
    }

    await userEvent.click(screen.getByRole("button", { name: "Restore" }));
    await userEvent.click(
      screen.getByRole("button", { name: "Delete forever" }),
    );

    expect(onRestore).toHaveBeenCalledTimes(1);
    expect(onDeleteForever).toHaveBeenCalledTimes(1);
  });
});

describe("ViewNote: related notes", () => {
  it("lists related notes when AI is on and opens one", async () => {
    vi.mocked(axiosInstance.get).mockResolvedValue({
      data: { notes: [{ _id: "n2", title: "Agenda ideas" }] },
    });
    const onOpenNote = vi.fn();
    renderView(NOTE, { aiEnabled: true, onOpenNote });

    await userEvent.click(
      await screen.findByRole("button", { name: "Agenda ideas" }),
    );

    expect(axiosInstance.get).toHaveBeenCalledWith("/related-notes/n1");
    expect(onOpenNote).toHaveBeenCalledWith({
      _id: "n2",
      title: "Agenda ideas",
    });
  });

  it("doesn't ask when AI is off, or for a note in Trash", () => {
    vi.mocked(axiosInstance.get).mockClear();
    renderView();
    renderView(
      { ...NOTE, _id: "n3", deletedAt: "2026-12-08T11:30:00Z" },
      { aiEnabled: true },
    );

    expect(axiosInstance.get).not.toHaveBeenCalled();
  });
});
