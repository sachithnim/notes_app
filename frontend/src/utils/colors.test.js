import { describe, expect, it } from "vitest";
import { getNoteColor, NOTE_COLORS } from "./colors";

describe("getNoteColor", () => {
  it("returns the matching colour", () => {
    expect(getNoteColor("yellow").card).toContain("bg-yellow-50");
  });

  it("falls back to default for unknown or missing names", () => {
    expect(getNoteColor("rainbow")).toBe(NOTE_COLORS[0]);
    expect(getNoteColor(undefined)).toBe(NOTE_COLORS[0]);
  });

  it("matches the backend's list of colours", () => {
    expect(NOTE_COLORS.map((c) => c.name)).toEqual([
      "default",
      "red",
      "orange",
      "yellow",
      "green",
      "blue",
      "purple",
      "pink",
    ]);
  });
});
