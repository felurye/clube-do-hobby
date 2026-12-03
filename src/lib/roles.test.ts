import { describe, expect, it } from "vitest";
import { hasAtLeastRole, isModeratorOrAbove } from "./roles";

describe("hasAtLeastRole", () => {
  it("allows a role equal to the required one", () => {
    expect(hasAtLeastRole("MODERATOR", "MODERATOR")).toBe(true);
  });

  it("allows a role above the required one", () => {
    expect(hasAtLeastRole("ADMIN", "MODERATOR")).toBe(true);
  });

  it("blocks a role below the required one", () => {
    expect(hasAtLeastRole("MEMBER", "MODERATOR")).toBe(false);
  });

  it("blocks when there is no role (logged out)", () => {
    expect(hasAtLeastRole(undefined, "MEMBER")).toBe(false);
  });
});

describe("isModeratorOrAbove", () => {
  it("is true for MODERATOR and ADMIN", () => {
    expect(isModeratorOrAbove("MODERATOR")).toBe(true);
    expect(isModeratorOrAbove("ADMIN")).toBe(true);
  });

  it("is false for MEMBER and undefined", () => {
    expect(isModeratorOrAbove("MEMBER")).toBe(false);
    expect(isModeratorOrAbove(undefined)).toBe(false);
  });
});
