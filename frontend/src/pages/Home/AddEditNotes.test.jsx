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
      content: "Milk",
      tags: ["home"],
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
      content: "C",
      tags: ["a", "b"],
    });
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
});
