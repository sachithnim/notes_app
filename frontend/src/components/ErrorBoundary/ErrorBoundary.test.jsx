import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import ErrorBoundary from "./ErrorBoundary";

const Broken = () => {
  throw new Error("note.tags is undefined");
};

describe("ErrorBoundary", () => {
  // React and the boundary log the error; keep the test output clean.
  beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));
  afterEach(() => vi.restoreAllMocks());

  it("shows its children when nothing goes wrong", () => {
    render(
      <ErrorBoundary>
        <p>All good</p>
      </ErrorBoundary>,
    );
    expect(screen.getByText("All good")).toBeInTheDocument();
  });

  it("shows a recovery screen instead of a blank page", () => {
    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Something went wrong");
    expect(
      screen.getByRole("button", { name: "Reload page" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Back to my notes" }),
    ).toHaveAttribute("href", "/dashboard");
  });

  it("does not show the error's details to the user", () => {
    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>,
    );
    expect(
      screen.queryByText(/note.tags is undefined/),
    ).not.toBeInTheDocument();
  });

  it("logs the error for developers", () => {
    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>,
    );
    expect(console.error).toHaveBeenCalledWith(
      "The app crashed while rendering:",
      expect.objectContaining({ message: "note.tags is undefined" }),
      expect.any(String),
    );
  });

  it("asks for a reload when a newer version has been deployed", () => {
    const Outdated = () => {
      throw new TypeError(
        "Failed to fetch dynamically imported module: /assets/Home-old.js",
      );
    };
    render(
      <ErrorBoundary>
        <Outdated />
      </ErrorBoundary>,
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      "A new version of Notes is available",
    );
    expect(
      screen.getByRole("button", { name: "Reload page" }),
    ).toBeInTheDocument();
  });
});
