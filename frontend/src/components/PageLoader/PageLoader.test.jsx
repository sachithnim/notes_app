import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import PageLoader from "./PageLoader";

describe("PageLoader", () => {
  it("tells screen readers that the page is loading", () => {
    render(<PageLoader />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading…");
  });
});
