import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";
// Adds DOM matchers such as toBeInTheDocument() and toHaveAttribute().
import "@testing-library/jest-dom/vitest";

// Unmount whatever the previous test rendered.
afterEach(() => {
  cleanup();
});
