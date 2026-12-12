import { describe, expect, it, vi } from "vitest";

const findFirst = vi.fn();
vi.mock("@/lib/prisma", () => ({
  prisma: { recommendation: { findFirst } },
}));

const { findPossibleDuplicate } = await import("./duplicates");

describe("findPossibleDuplicate", () => {
  it("matches by title alone when phone/instagram are absent", async () => {
    findFirst.mockResolvedValueOnce(null);

    await findPossibleDuplicate({ title: "Salão da Ana" });

    expect(findFirst).toHaveBeenCalledWith({
      where: { OR: [{ title: { equals: "Salão da Ana", mode: "insensitive" } }] },
      select: { id: true, title: true },
    });
  });

  it("adds phone and instagram clauses when given", async () => {
    findFirst.mockResolvedValueOnce(null);

    await findPossibleDuplicate({
      title: "Salão da Ana",
      phone: "11999999999",
      instagram: "@salaodaana",
    });

    expect(findFirst).toHaveBeenCalledWith({
      where: {
        OR: [
          { title: { equals: "Salão da Ana", mode: "insensitive" } },
          { phone: "11999999999" },
          { instagram: "@salaodaana" },
        ],
      },
      select: { id: true, title: true },
    });
  });

  it("excludes the given id, for editing without flagging itself", async () => {
    findFirst.mockResolvedValueOnce(null);

    await findPossibleDuplicate({ title: "Salão da Ana" }, "existing-id");

    expect(findFirst).toHaveBeenCalledWith({
      where: {
        OR: [{ title: { equals: "Salão da Ana", mode: "insensitive" } }],
        id: { not: "existing-id" },
      },
      select: { id: true, title: true },
    });
  });

  it("returns the match the database gives back", async () => {
    findFirst.mockResolvedValueOnce({ id: "abc", title: "Salão da Ana" });

    const result = await findPossibleDuplicate({ title: "Salão da Ana" });

    expect(result).toEqual({ id: "abc", title: "Salão da Ana" });
  });
});
