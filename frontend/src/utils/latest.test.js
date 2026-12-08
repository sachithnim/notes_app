import { describe, expect, it } from "vitest";
import { createLatestGuard } from "./latest";

describe("createLatestGuard", () => {
  it("only the most recently started request is the latest", () => {
    const startRequest = createLatestGuard();
    const first = startRequest();
    expect(first()).toBe(true);

    const second = startRequest();
    expect(first()).toBe(false);
    expect(second()).toBe(true);
  });

  it("keeps separate guards independent", () => {
    const a = createLatestGuard()();
    createLatestGuard()();
    expect(a()).toBe(true);
  });
});
