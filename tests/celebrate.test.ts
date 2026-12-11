import { describe, expect, it } from "vitest";
import { DECKS } from "../src/decks";
import { currentCardId, isFinished, progressLabel, startGame } from "../src/game";
import { MATCH_SHOW_MS, MATCH_TEXT, voteWithCelebration } from "../src/celebrate";

const deck = DECKS[0];

describe("It's a match!", () => {
  it("swipe doprava ukáže nápis s emoji a názvem karty", () => {
    const { celebration } = voteWithCelebration(startGame(deck), deck, "like");
    expect(celebration).not.toBeNull();
    expect(celebration!.title).toContain("It's a match!");
    expect(celebration!.title).toBe(MATCH_TEXT);
    expect(celebration!.emoji).toBe(deck.cards[0].emoji);
    expect(celebration!.text).toBe(deck.cards[0].title);
  });

  it("swipe doleva nápis neukáže", () => {
    const { celebration } = voteWithCelebration(startGame(deck), deck, "nope");
    expect(celebration).toBeNull();
  });

  it("nápis zmizí zhruba po sekundě", () => {
    expect(MATCH_SHOW_MS).toBeGreaterThanOrEqual(500);
    expect(MATCH_SHOW_MS).toBeLessThanOrEqual(1500);
  });

  it("po matchi je na řadě další karta se správným počítadlem", () => {
    const { state } = voteWithCelebration(startGame(deck), deck, "like");
    expect(state.matches).toEqual([deck.cards[0].id]);
    expect(currentCardId(state)).toBe(deck.cards[1].id);
    expect(progressLabel(state)).toBe(`2/${deck.cards.length}`);
  });

  it("po poslední kartě s matchem je konec a přehled má všechny matche", () => {
    let g = startGame(deck);
    let last = null;
    for (const _ of deck.cards) {
      const res = voteWithCelebration(g, deck, "like");
      g = res.state;
      last = res.celebration;
    }
    expect(last!.text).toBe(deck.cards[deck.cards.length - 1].title);
    expect(isFinished(g)).toBe(true);
    expect(g.matches).toEqual(deck.cards.map((c) => c.id));
  });

  it("po konci hry už nápis neukáže", () => {
    let g = startGame(deck);
    for (const _ of deck.cards) g = voteWithCelebration(g, deck, "nope").state;
    const res = voteWithCelebration(g, deck, "like");
    expect(res.celebration).toBeNull();
    expect(res.state).toEqual(g);
  });
});
