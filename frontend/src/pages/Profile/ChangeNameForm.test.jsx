import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axiosInstance from "../../utils/axiosInstance";
import ChangeNameForm from "./ChangeNameForm";

vi.mock("../../utils/axiosInstance", () => ({
  default: { patch: vi.fn() },
  getErrorMessage: (err) =>
    err.response?.data?.message || "Something went wrong",
}));

const renderForm = () => {
  const onSaved = vi.fn();
  render(<ChangeNameForm currentName="Jane Doe" onSaved={onSaved} />);
  return { onSaved, user: userEvent.setup() };
};

const nameField = () => screen.getByLabelText("FULL NAME");
const saveButton = () => screen.getByRole("button", { name: "Save name" });

describe("ChangeNameForm", () => {
  beforeEach(() => {
    vi.mocked(axiosInstance.patch).mockReset();
  });

  it("starts with the current name and nothing to save", () => {
    renderForm();

    expect(nameField()).toHaveValue("Jane Doe");
    expect(saveButton()).toBeDisabled();
  });

  it("saves the trimmed name and reports it", async () => {
    vi.mocked(axiosInstance.patch).mockResolvedValue({
      data: { user: { fullName: "Jane Smith" } },
    });
    const { user, onSaved } = renderForm();

    await user.clear(nameField());
    await user.type(nameField(), "  Jane Smith ");
    await user.click(saveButton());

    expect(axiosInstance.patch).toHaveBeenCalledWith("/me", {
      fullName: "Jane Smith",
    });
    expect(onSaved).toHaveBeenCalledWith({ fullName: "Jane Smith" });
    expect(screen.getByRole("status")).toHaveTextContent("Name updated.");
  });

  it("does not send an empty name", async () => {
    const { user } = renderForm();

    await user.clear(nameField());
    await user.type(nameField(), "   ");
    await user.click(saveButton());

    expect(axiosInstance.patch).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Please enter your name.",
    );
  });

  it("shows the server's error", async () => {
    vi.mocked(axiosInstance.patch).mockRejectedValue({
      response: {
        data: { message: "Full name must be at most 100 characters" },
      },
    });
    const { user, onSaved } = renderForm();

    await user.type(nameField(), "x");
    await user.click(saveButton());

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Full name must be at most 100 characters",
    );
    expect(onSaved).not.toHaveBeenCalled();
  });
});
