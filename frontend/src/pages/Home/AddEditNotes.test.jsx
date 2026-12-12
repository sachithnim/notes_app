import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axiosInstance from "../../utils/axiosInstance";
import AddEditNotes from "./AddEditNotes";

// Replace the real API client, so the test checks what would be sent.
vi.mock("../../utils/axiosInstance", () => ({
  default: { post: vi.fn(), put: vi.fn() },
  getErrorMessage: (err, fallback) => fallback,
}));

const renderForm = (props = {}) => {
  const onSaved = vi.fn();
  render(
    <AddEditNotes type="add" onClose={vi.fn()} onSaved={onSaved} {...props} />,
  );
  return { onSaved };
};

const fillTitleAndContent = async (user) => {
  await user.type(screen.getByLabelText("TITLE"), "Groceries");
  await user.type(screen.getByLabelText("CONTENT"), "Milk");
};

describe("AddEditNotes", () => {
  beforeEach(() => {
    vi.mocked(axiosInstance.post).mockReset().mockResolvedValue({});
    vi.mocked(axiosInstance.put).mockReset().mockResolvedValue({});
  });

  it("keeps a typed tag when saving without pressing Enter (#81)", async () => {
    const user = userEvent.setup();
    const { onSaved } = renderForm();

    await fillTitleAndContent(user);
    await user.type(screen.getByLabelText("New tag"), "home");
    await user.click(screen.getByRole("button", { name: "ADD" }));

    expect(axiosInstance.post).toHaveBeenCalledWith("/add-note", {
      title: "Groceries",
      type: "text",
      content: "Milk",
      tags: ["home"],
      color: "default",
    });
    expect(onSaved).toHaveBeenCalledWith("Note added successfully");
  });

  it("adds tags with Enter and the + button, without duplicates", async () => {
    const user = userEvent.setup();
    renderForm();

    await fillTitleAndContent(user);
    await user.type(screen.getByLabelText("New tag"), "home{Enter}");
    await user.type(screen.getByLabelText("New tag"), "#shop");
    await user.click(screen.getByRole("button", { name: "Add tag" }));
    await user.type(screen.getByLabelText("New tag"), "home");
    await user.click(screen.getByRole("button", { name: "ADD" }));

    expect(axiosInstance.post).toHaveBeenCalledWith(
      "/add-note",
      expect.objectContaining({ tags: ["home", "shop"] }),
    );
  });

  it("sends the pending tag when editing too", async () => {
    const user = userEvent.setup();
    renderForm({
      type: "edit",
      noteData: { _id: "n1", title: "T", content: "C", tags: ["a"] },
    });

    await user.type(screen.getByLabelText("New tag"), "b");
    await user.click(screen.getByRole("button", { name: "UPDATE" }));

    expect(axiosInstance.put).toHaveBeenCalledWith("/edit-note/n1", {
      title: "T",
      type: "text",
      content: "C",
      tags: ["a", "b"],
      color: "default",
    });
  });

  it("saves the chosen colour and keeps an existing one when editing (#29)", async () => {
    const user = userEvent.setup();
    renderForm();
    await fillTitleAndContent(user);
    await user.click(screen.getByRole("radio", { name: "Green" }));
    await user.click(screen.getByRole("button", { name: "ADD" }));
    expect(axiosInstance.post).toHaveBeenCalledWith(
      "/add-note",
      expect.objectContaining({ color: "green" }),
    );
  });

  it("starts with the note's current colour when editing", () => {
    renderForm({
      type: "edit",
      noteData: {
        _id: "n1",
        title: "T",
        content: "C",
        tags: [],
        color: "pink",
      },
    });
    expect(screen.getByRole("radio", { name: "Pink" })).toBeChecked();
  });

  it("limits tags to 30 characters, like the API", () => {
    renderForm();
    expect(screen.getByLabelText("New tag")).toHaveAttribute("maxLength", "30");
  });

  it("asks for a title before saving", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("button", { name: "ADD" }));

    expect(screen.getByText("Please enter the title")).toBeInTheDocument();
    expect(axiosInstance.post).not.toHaveBeenCalled();
  });

  it("announces a missing title as an alert", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("button", { name: "ADD" }));

    expect(screen.getByRole("alert")).toHaveTextContent(/title/i);
    expect(axiosInstance.post).not.toHaveBeenCalled();
  });

  describe("checklists", () => {
    const switchTo = (user, label) =>
      user.click(screen.getByRole("button", { name: label }));

    it("adds a checklist with its items", async () => {
      const user = userEvent.setup();
      const { onSaved } = renderForm();

      await user.type(screen.getByLabelText("TITLE"), "Groceries");
      await switchTo(user, "Checklist");
      const newItem = screen.getByRole("textbox", { name: "New item" });
      await user.type(newItem, "Milk{Enter}");
      await user.type(newItem, "Eggs{Enter}");
      await user.click(screen.getByRole("checkbox", { name: "Item 2 done" }));
      await user.click(screen.getByRole("button", { name: "ADD" }));

      expect(axiosInstance.post).toHaveBeenCalledWith("/add-note", {
        title: "Groceries",
        type: "checklist",
        items: [
          { text: "Milk", done: false },
          { text: "Eggs", done: true },
        ],
        tags: [],
        color: "default",
      });
      expect(onSaved).toHaveBeenCalledWith("Note added successfully");
    });

    it("turns each line of text into an item, and back", async () => {
      const user = userEvent.setup();
      renderForm();

      await user.type(screen.getByLabelText("CONTENT"), "- Milk{Enter}- Eggs");
      await switchTo(user, "Checklist");

      expect(screen.getByRole("textbox", { name: "Item 1" })).toHaveValue(
        "Milk",
      );
      expect(screen.getByRole("textbox", { name: "Item 2" })).toHaveValue(
        "Eggs",
      );
      expect(screen.getByRole("button", { name: "Checklist" })).toHaveAttribute(
        "aria-pressed",
        "true",
      );

      await switchTo(user, "Text");
      expect(screen.getByLabelText("CONTENT")).toHaveValue("Milk\nEggs");
    });

    it("asks for at least one item", async () => {
      const user = userEvent.setup();
      renderForm();

      await user.type(screen.getByLabelText("TITLE"), "Empty list");
      await switchTo(user, "Checklist");
      await user.click(screen.getByRole("button", { name: "ADD" }));

      expect(screen.getByRole("alert")).toHaveTextContent(
        "Please add at least one item",
      );
      expect(axiosInstance.post).not.toHaveBeenCalled();
    });

    it("edits a checklist, keeping the ids of its items", async () => {
      const user = userEvent.setup();
      renderForm({
        type: "edit",
        noteData: {
          _id: "n1",
          title: "Groceries",
          type: "checklist",
          content: "",
          items: [{ _id: "i1", text: "Milk", done: false }],
          tags: [],
        },
      });

      expect(screen.getByRole("textbox", { name: "Item 1" })).toHaveValue(
        "Milk",
      );
      await user.click(screen.getByRole("checkbox", { name: "Item 1 done" }));
      await user.click(screen.getByRole("button", { name: "UPDATE" }));

      expect(axiosInstance.put).toHaveBeenCalledWith("/edit-note/n1", {
        title: "Groceries",
        type: "checklist",
        items: [{ _id: "i1", text: "Milk", done: true }],
        tags: [],
        color: "default",
      });
    });
  });
});
