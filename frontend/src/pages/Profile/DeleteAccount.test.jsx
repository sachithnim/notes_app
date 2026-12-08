import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Modal from "react-modal";
import axiosInstance from "../../utils/axiosInstance";
import { clearSession } from "../../utils/auth";
import DeleteAccount from "./DeleteAccount";

vi.mock("../../utils/axiosInstance", () => ({
  default: { delete: vi.fn() },
  getErrorMessage: (err) =>
    err.response?.data?.message || "Something went wrong",
}));
vi.mock("../../utils/auth", () => ({ clearSession: vi.fn() }));

beforeAll(() => {
  Modal.setAppElement(document.createElement("div"));
});

const setup = () => {
  render(
    <MemoryRouter initialEntries={["/profile"]}>
      <Routes>
        <Route path="/profile" element={<DeleteAccount />} />
        <Route path="/login" element={<p>Login page</p>} />
      </Routes>
    </MemoryRouter>,
  );
  return userEvent.setup();
};

// The first "Delete account" button is in the form, the dialog adds a second.
const startDelete = async (user, password = "secret123") => {
  if (password)
    await user.type(screen.getByLabelText("Password to confirm"), password);
  await user.click(screen.getByRole("button", { name: "Delete account" }));
};

const confirmButton = () =>
  within(screen.getByRole("dialog")).getByRole("button", {
    name: "Delete account",
  });

describe("DeleteAccount", () => {
  beforeEach(() => {
    vi.mocked(axiosInstance.delete).mockReset().mockResolvedValue({});
    vi.mocked(clearSession).mockReset();
  });

  it("asks for the password before anything else", async () => {
    const user = setup();

    await startDelete(user, "");

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Please enter your password.",
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("asks again in a dialog, and Cancel deletes nothing", async () => {
    const user = setup();

    await startDelete(user);
    expect(screen.getByRole("dialog")).toHaveTextContent(
      "Delete your account?",
    );

    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(axiosInstance.delete).not.toHaveBeenCalled();
  });

  it("deletes the account, logs out and goes to the login page", async () => {
    const user = setup();

    await startDelete(user);
    await user.click(confirmButton());

    expect(axiosInstance.delete).toHaveBeenCalledWith("/me", {
      data: { password: "secret123" },
    });
    expect(clearSession).toHaveBeenCalled();
    expect(await screen.findByText("Login page")).toBeInTheDocument();
  });

  it("stays put and shows the error when the password is wrong", async () => {
    vi.mocked(axiosInstance.delete).mockRejectedValue({
      response: { data: { message: "Password is incorrect" } },
    });
    const user = setup();

    await startDelete(user, "wrong-one");
    await user.click(confirmButton());

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Password is incorrect",
    );
    expect(clearSession).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
