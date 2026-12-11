import { describe, expect, it } from "vitest";
import { APP } from "../src/app";
import { DECKS, cardsByIds, findDeck } from "../src/decks";

describe("balíčky", () => {
  it("aplikace se jmenuje OA Swipe", () => {
    expect(APP.name).toBe("OA Swipe");
  });

  it("jsou tři: výlet, jídlo a akce ve škole", () => {
    expect(DECKS.map((d) => d.title)).toEqual(["Třídní výlet", "Jídlo", "Akce ve škole"]);
  });

  it("každý má asi 10 karet s emoji, názvem a popisem", () => {
    for (const d of DECKS) {
      expect(d.cards.length).toBeGreaterThanOrEqual(8);
      expect(d.cards.length).toBeLessThanOrEqual(12);
      for (const c of d.cards) {
        expect(c.emoji.trim()).not.toBe("");
        expect(c.title.trim()).not.toBe("");
        expect(c.text.trim()).not.toBe("");
      }
    }
  });

  it("ID karet jsou unikátní napříč balíčky", () => {
    const ids = DECKS.flatMap((d) => d.cards.map((c) => c.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("findDeck najde balíček podle ID", () => {
    expect(findDeck("jidlo")?.title).toBe("Jídlo");
    expect(findDeck("neexistuje")).toBeUndefined();
  });

  it("cardsByIds vrátí karty v pořadí balíčku a ignoruje cizí ID", () => {
    const deck = findDeck("jidlo")!;
    const cards = cardsByIds(deck, ["jidlo-zmrzlina", "jidlo-pizza", "vylet-zoo"]);
    expect(cards.map((c) => c.id)).toEqual(["jidlo-pizza", "jidlo-zmrzlina"]);
  });
});
