import { afterEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { ProtectedRoute, PublicOnlyRoute } from "./ProtectedRoute";
import { clearSession, markLoggedIn } from "../../utils/auth";

// The two guards with a page behind each, starting at `path`.
const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<p>Dashboard page</p>} />
        </Route>
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<p>Login page</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );

afterEach(clearSession);

describe("ProtectedRoute", () => {
  it("shows the page to a logged-in user", () => {
    markLoggedIn();
    renderAt("/dashboard");
    expect(screen.getByText("Dashboard page")).toBeInTheDocument();
  });

  it("sends a logged-out user to /login", () => {
    renderAt("/dashboard");
    expect(screen.getByText("Login page")).toBeInTheDocument();
  });
});

describe("PublicOnlyRoute", () => {
  it("shows the login page to a logged-out user", () => {
    renderAt("/login");
    expect(screen.getByText("Login page")).toBeInTheDocument();
  });

  it("sends a logged-in user to the dashboard", () => {
    markLoggedIn();
    renderAt("/login");
    expect(screen.getByText("Dashboard page")).toBeInTheDocument();
  });
});
