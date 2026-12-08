import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axiosInstance from "../../utils/axiosInstance";
import ChangePasswordForm from "./ChangePasswordForm";

vi.mock("../../utils/axiosInstance", () => ({
  default: { put: vi.fn() },
  getErrorMessage: (err) =>
    err.response?.data?.message || "Something went wrong",
}));

const setup = () => {
  render(<ChangePasswordForm />);
  return userEvent.setup();
};

const fill = async (user, { current, next, confirm }) => {
  if (current)
    await user.type(screen.getByLabelText("Current password"), current);
  if (next) await user.type(screen.getByLabelText("New password"), next);
  if (confirm)
    await user.type(screen.getByLabelText("Confirm new password"), confirm);
  await user.click(screen.getByRole("button", { name: "Change password" }));
};

describe("ChangePasswordForm", () => {
  beforeEach(() => {
    vi.mocked(axiosInstance.put).mockReset().mockResolvedValue({});
  });

  it("sends the current and new password, then clears the fields", async () => {
    const user = setup();

    await fill(user, {
      current: "secret123",
      next: "newsecret1",
      confirm: "newsecret1",
    });

    expect(axiosInstance.put).toHaveBeenCalledWith("/me/password", {
      currentPassword: "secret123",
      newPassword: "newsecret1",
    });
    expect(screen.getByRole("status")).toHaveTextContent(
      "Password changed. Your other devices have been logged out.",
    );
    expect(screen.getByLabelText("Current password")).toHaveValue("");
    expect(screen.getByLabelText("New password")).toHaveValue("");
  });

  it.each([
    [
      "the current password is missing",
      { next: "newsecret1", confirm: "newsecret1" },
      "Please enter your current password.",
    ],
    [
      "the new password is too short",
      { current: "secret123", next: "123", confirm: "123" },
      "at least 6 characters",
    ],
    [
      "the new passwords don't match",
      { current: "secret123", next: "newsecret1", confirm: "newsecret2" },
      "The new passwords don't match.",
    ],
  ])("does not send anything when %s", async (_, values, message) => {
    const user = setup();

    await fill(user, values);

    expect(axiosInstance.put).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(message);
  });

  it("shows the server's error and keeps what was typed", async () => {
    vi.mocked(axiosInstance.put).mockRejectedValue({
      response: { data: { message: "Current password is incorrect" } },
    });
    const user = setup();

    await fill(user, {
      current: "wrong-one",
      next: "newsecret1",
      confirm: "newsecret1",
    });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Current password is incorrect",
    );
    expect(screen.getByLabelText("New password")).toHaveValue("newsecret1");
  });
});
