import { beforeEach, describe, expect, it } from "vitest";
import { clearSession, isLoggedIn, markLoggedIn } from "./auth";

describe("session hint", () => {
  beforeEach(() => localStorage.clear());

  it("is logged out by default", () => {
    expect(isLoggedIn()).toBe(false);
  });

  it("remembers a login and forgets it again", () => {
    markLoggedIn();
    expect(isLoggedIn()).toBe(true);

    clearSession();
    expect(isLoggedIn()).toBe(false);
  });

  it("never stores a token, only a flag", () => {
    markLoggedIn();
    expect(Object.values(localStorage)).toEqual(["1"]);
  });

  it("does not count a token from older versions as logged in", () => {
    localStorage.setItem("token", "eyJ.old.token");
    expect(isLoggedIn()).toBe(false);
  });

  it("removes a token from older versions on login and logout", () => {
    localStorage.setItem("token", "eyJ.old.token");
    markLoggedIn();
    expect(localStorage.getItem("token")).toBeNull();

    localStorage.setItem("token", "eyJ.old.token");
    clearSession();
    expect(localStorage.getItem("token")).toBeNull();
  });
});
