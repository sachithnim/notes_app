import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Modal from "react-modal";
import axiosInstance from "../../utils/axiosInstance";
import AskNotesDialog from "./AskNotesDialog";

vi.mock("../../utils/axiosInstance", () => ({
  default: { post: vi.fn() },
  getErrorMessage: (err, fallback) => err.response?.data?.message || fallback,
}));

beforeAll(() => Modal.setAppElement(document.createElement("div")));
beforeEach(() => {
  vi.mocked(axiosInstance.post).mockReset();
});

const renderDialog = () => {
  const onOpenNote = vi.fn();
  render(<AskNotesDialog isOpen onClose={() => {}} onOpenNote={onOpenNote} />);
  return { onOpenNote, user: userEvent.setup() };
};

const trip = { _id: "n1", title: "Trip budget" };

describe("AskNotesDialog", () => {
  it("asks the question and shows the answer with the notes it used", async () => {
    vi.mocked(axiosInstance.post).mockResolvedValue({
      data: { answer: "Your budget is 500 euros.", notes: [trip] },
    });
    const { user, onOpenNote } = renderDialog();

    await user.type(
      screen.getByLabelText("Question"),
      "  Trip budget?  {Enter}",
    );

    expect(axiosInstance.post).toHaveBeenCalledWith(
      "/ask-notes",
      { question: "Trip budget?" },
      { timeout: 60000 },
    );
    const answer = await screen.findByRole("region", { name: "Answer" });
    expect(answer).toHaveTextContent("Your budget is 500 euros.");

    await user.click(screen.getByRole("button", { name: "Trip budget" }));
    expect(onOpenNote).toHaveBeenCalledWith(trip);
  });

  it("says it is thinking, and can't be asked twice meanwhile", async () => {
    vi.mocked(axiosInstance.post).mockReturnValue(new Promise(() => {}));
    const { user } = renderDialog();

    await user.type(screen.getByLabelText("Question"), "Budget?");
    await user.click(screen.getByRole("button", { name: "Ask" }));

    expect(screen.getByRole("button", { name: "Thinking…" })).toBeDisabled();
    expect(axiosInstance.post).toHaveBeenCalledTimes(1);
  });

  it("can't ask an empty question; Shift+Enter starts a new line", async () => {
    const { user } = renderDialog();

    expect(screen.getByRole("button", { name: "Ask" })).toBeDisabled();
    await user.type(
      screen.getByLabelText("Question"),
      "Line one{Shift>}{Enter}{/Shift}two",
    );

    expect(screen.getByLabelText("Question")).toHaveValue("Line one\ntwo");
    expect(axiosInstance.post).not.toHaveBeenCalled();
  });

  it("shows the server's message when it fails", async () => {
    vi.mocked(axiosInstance.post).mockRejectedValue({
      response: {
        data: { message: "You've asked a lot of questions this hour." },
      },
    });
    const { user } = renderDialog();

    await user.type(screen.getByLabelText("Question"), "Budget?{Enter}");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "You've asked a lot of questions this hour.",
    );
  });

  it("shows only the answer when no notes were used", async () => {
    vi.mocked(axiosInstance.post).mockResolvedValue({
      data: {
        answer: "I couldn't find anything about that in your notes.",
        notes: [],
      },
    });
    const { user } = renderDialog();

    await user.type(screen.getByLabelText("Question"), "Cats?{Enter}");

    await screen.findByRole("region", { name: "Answer" });
    expect(screen.queryByText("From these notes")).toBeNull();
  });
});
