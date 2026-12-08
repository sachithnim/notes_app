import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { NotesLoading } from "./NoteCardSkeleton";

describe("NotesLoading", () => {
  it("tells screen readers that notes are loading", () => {
    render(<NotesLoading />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading notes…");
  });

  it("shows placeholder cards that are hidden from screen readers", () => {
    const { container } = render(<NotesLoading count={4} />);
    const cards = container.querySelectorAll(".animate-pulse");
    expect(cards).toHaveLength(4);
    cards.forEach((card) =>
      expect(card).toHaveAttribute("aria-hidden", "true"),
    );
  });

  it("stops the pulse when the user prefers reduced motion", () => {
    const { container } = render(<NotesLoading count={1} />);
    expect(container.querySelector(".animate-pulse")).toHaveClass(
      "motion-reduce:animate-none",
    );
  });
});
