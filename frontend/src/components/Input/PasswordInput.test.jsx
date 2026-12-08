import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PasswordInput from "./PasswordInput";

describe("PasswordInput", () => {
  it("shows and hides the password using only the keyboard (#83)", async () => {
    const user = userEvent.setup();
    render(<PasswordInput value="secret" onChange={() => {}} />);
    const input = screen.getByLabelText("Password");
    const toggle = screen.getByRole("button", { name: "Show password" });

    expect(input).toHaveAttribute("type", "password");
    expect(toggle).toHaveAttribute("aria-pressed", "false");

    await user.tab(); // the password field
    await user.tab(); // the toggle
    expect(toggle).toHaveFocus();

    await user.keyboard("{Enter}");
    expect(input).toHaveAttribute("type", "text");
    expect(toggle).toHaveAttribute("aria-pressed", "true");

    await user.keyboard(" ");
    expect(input).toHaveAttribute("type", "password");
  });

  it("does not submit the surrounding form", async () => {
    const user = userEvent.setup();
    let submitted = false;
    render(
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitted = true;
        }}
      >
        <PasswordInput value="" onChange={() => {}} />
      </form>,
    );

    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(submitted).toBe(false);
  });

  it("passes maxLength to the input", () => {
    render(<PasswordInput value="" onChange={() => {}} maxLength={72} />);
    expect(screen.getByLabelText("Password")).toHaveAttribute(
      "maxLength",
      "72",
    );
  });

  it("passes the autoComplete hint and uses the placeholder as its label", () => {
    render(
      <PasswordInput
        value=""
        onChange={() => {}}
        placeholder="New password"
        autoComplete="new-password"
      />,
    );

    expect(screen.getByLabelText("New password")).toHaveAttribute(
      "autocomplete",
      "new-password",
    );
  });
});
