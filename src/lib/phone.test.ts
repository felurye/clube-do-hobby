import { describe, expect, it } from "vitest";
import { formatPhone, isValidPhone, phoneDigits, whatsappUrl } from "./phone";
import { CITIES, NEIGHBORHOODS_BY_CITY } from "./locations";

describe("phone", () => {
  it("keeps only digits, up to 11", () => {
    expect(phoneDigits("(85) 98765-4321 ramal 2")).toBe("85987654321");
  });

  it.each([
    ["85987654321", "(85) 98765-4321"],
    ["8534567890", "(85) 3456-7890"],
    ["859876", "(85) 9876"],
    ["85", "(85"],
    ["", ""],
  ])("masks %j as %j", (value, masked) => {
    expect(formatPhone(value)).toBe(masked);
  });

  it("validates 10 or 11 digits", () => {
    expect(isValidPhone("8534567890")).toBe(true);
    expect(isValidPhone("85987654321")).toBe(true);
    expect(isValidPhone("987654321")).toBe(false);
  });

  it("builds the WhatsApp link with the country code and message", () => {
    expect(whatsappUrl("85987654321")).toBe(
      "https://wa.me/5585987654321?text=Ol%C3%A1!%20Encontrei%20sua%20indica%C3%A7%C3%A3o%20pelo%20Clube%20do%20Hobby.",
    );
  });
});

describe("locations", () => {
  it("lists Fortaleza first with its 121 neighborhoods", () => {
    expect(CITIES[0]).toBe("Fortaleza");
    expect(NEIGHBORHOODS_BY_CITY.Fortaleza).toHaveLength(121);
    expect(new Set(NEIGHBORHOODS_BY_CITY.Fortaleza).size).toBe(121);
  });
});
