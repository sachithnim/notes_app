import { beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ThemeToggle from "./ThemeToggle";

describe("ThemeToggle", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = "";
  });

  it("cycles System -> Light -> Dark, saves it and applies it", async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);

    const button = screen.getByRole("button", { name: /^Theme: System/ });
    await user.click(button);
    expect(button).toHaveAccessibleName("Theme: Light. Switch to Dark");
    expect(document.documentElement).not.toHaveClass("dark");

    await user.click(button);
    expect(button).toHaveAccessibleName("Theme: Dark. Switch to System");
    expect(document.documentElement).toHaveClass("dark");
    expect(localStorage.getItem("notes.theme")).toBe("dark");
  });

  it("starts from the saved theme", () => {
    localStorage.setItem("notes.theme", "dark");
    render(<ThemeToggle />);
    expect(
      screen.getByRole("button", { name: /^Theme: Dark/ }),
    ).toBeInTheDocument();
    expect(document.documentElement).toHaveClass("dark");
  });
});
