import { describe, expect, it } from "vitest";
import { instagramUrl, isValidInstagram, normalizeInstagram, sanitizeInstagramInput } from "./instagram";

describe("instagramUrl", () => {
  it.each(["@salaodaana", "salaodaana", " @SalaoDaAna ", "https://www.instagram.com/salaodaana/?hl=pt", "instagram.com/salaodaana"])(
    "builds the lowercase profile link from %j",
    (value) => {
      expect(instagramUrl(value)).toBe("https://www.instagram.com/salaodaana/");
    },
  );

  it.each(["", "@", "salão da ana", "javascript:alert(1)", "https://evil.com/salaodaana"])(
    "returns null for %j",
    (value) => {
      expect(instagramUrl(value)).toBeNull();
    },
  );
});

describe("instagram username rules", () => {
  it("normalizes to lowercase without @", () => {
    expect(normalizeInstagram("@Arte.Helia")).toBe("arte.helia");
  });

  it("strips @, spaces and unsupported characters while typing", () => {
    expect(sanitizeInstagramInput("@Arte Hélia!_1")).toBe("artehlia_1");
    expect(sanitizeInstagramInput("a".repeat(40))).toHaveLength(30);
  });

  it.each(["arte.helia", "a_b", "x1"])("accepts %j", (handle) => {
    expect(isValidInstagram(handle)).toBe(true);
  });

  it.each([".arte", "arte.", "arte..helia", "a".repeat(31), "Arte"])("rejects %j", (handle) => {
    expect(isValidInstagram(handle)).toBe(false);
  });
});
