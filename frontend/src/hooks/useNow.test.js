import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import useNow from "./useNow";

describe("useNow", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-12T10:00:00Z"));
  });
  afterEach(() => vi.useRealTimers());

  it("starts at the current time", () => {
    const { result } = renderHook(() => useNow());
    expect(result.current).toBe(Date.parse("2026-12-12T10:00:00Z"));
  });

  it("moves forward every minute by default", () => {
    const { result } = renderHook(() => useNow());

    act(() => vi.advanceTimersByTime(60_000));

    expect(result.current).toBe(Date.parse("2026-12-12T10:01:00Z"));
  });

  it("uses the interval it is given", () => {
    const { result } = renderHook(() => useNow(1000));

    act(() => vi.advanceTimersByTime(1000));

    expect(result.current).toBe(Date.parse("2026-12-12T10:00:01Z"));
  });

  it("stops its timer when unmounted", () => {
    const { unmount } = renderHook(() => useNow());
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
