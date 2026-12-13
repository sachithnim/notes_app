import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axiosInstance from "../../utils/axiosInstance";
import RelatedNotes from "./RelatedNotes";

vi.mock("../../utils/axiosInstance", () => ({ default: { get: vi.fn() } }));

// Braces: a function returned from beforeEach would run as cleanup.
beforeEach(() => {
  vi.mocked(axiosInstance.get).mockReset();
});

const fence = { _id: "n2", title: "Fence paint" };

describe("RelatedNotes", () => {
  it("lists the related notes and opens one when clicked", async () => {
    vi.mocked(axiosInstance.get).mockResolvedValue({
      data: { notes: [fence] },
    });
    const onOpenNote = vi.fn();
    render(<RelatedNotes noteId="n1" onOpenNote={onOpenNote} />);

    await userEvent.click(
      await screen.findByRole("button", { name: "Fence paint" }),
    );

    expect(axiosInstance.get).toHaveBeenCalledWith("/related-notes/n1");
    expect(
      screen.getByRole("region", { name: "Related notes" }),
    ).toBeInTheDocument();
    expect(onOpenNote).toHaveBeenCalledWith(fence);
  });

  it("shows nothing when there are none", async () => {
    const empty = Promise.resolve({ data: { notes: [] } });
    vi.mocked(axiosInstance.get).mockReturnValue(empty);
    const { container } = render(
      <RelatedNotes noteId="n1" onOpenNote={() => {}} />,
    );

    await empty;
    expect(container).toBeEmptyDOMElement();
  });

  it("shows nothing when the request fails", async () => {
    vi.mocked(axiosInstance.get).mockRejectedValue(new Error("503"));
    const { container } = render(
      <RelatedNotes noteId="n1" onOpenNote={() => {}} />,
    );

    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(axiosInstance.get).toHaveBeenCalled();
    expect(container).toBeEmptyDOMElement();
  });

  it("ignores an answer that arrives after it was closed", async () => {
    let answer;
    vi.mocked(axiosInstance.get).mockReturnValue(
      new Promise((r) => (answer = r)),
    );
    const { unmount } = render(
      <RelatedNotes noteId="n1" onOpenNote={() => {}} />,
    );

    unmount();
    answer({ data: { notes: [fence] } });
    await Promise.resolve();

    expect(screen.queryByText("Fence paint")).toBeNull();
  });
});
