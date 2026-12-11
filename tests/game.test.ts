import { describe, expect, it } from "vitest";
import { DECKS } from "../src/decks";
import {
  currentCardId,
  isFinished,
  matchWord,
  progressLabel,
  restartGame,
  startGame,
  vote,
} from "../src/game";

const deck = DECKS[0];

describe("hra", () => {
  it("začíná od první karty bez matchů", () => {
    const g = startGame(deck);
    expect(g.index).toBe(0);
    expect(g.matches).toEqual([]);
    expect(currentCardId(g)).toBe(deck.cards[0].id);
    expect(progressLabel(g)).toBe(`1/${deck.cards.length}`);
  });

  it("swipe doprava přidá kartu do matchů", () => {
    const g = vote(startGame(deck), "like");
    expect(g.matches).toEqual([deck.cards[0].id]);
    expect(g.index).toBe(1);
  });

  it("swipe doleva kartu do matchů nepřidá", () => {
    const g = vote(startGame(deck), "nope");
    expect(g.matches).toEqual([]);
    expect(g.index).toBe(1);
  });

  it("nemění původní stav", () => {
    const g = startGame(deck);
    vote(g, "like");
    expect(g.index).toBe(0);
    expect(g.matches).toEqual([]);
  });

  it("počítadlo ukazuje kartu, která je na řadě", () => {
    let g = startGame(deck);
    g = vote(g, "like");
    g = vote(g, "nope");
    expect(progressLabel(g)).toBe(`3/${deck.cards.length}`);
  });

  it("po poslední kartě je konec a zobrazí se přehled matchů", () => {
    let g = startGame(deck);
    deck.cards.forEach((_, i) => {
      expect(isFinished(g)).toBe(false);
      g = vote(g, i % 2 === 0 ? "like" : "nope");
    });
    expect(isFinished(g)).toBe(true);
    expect(currentCardId(g)).toBeNull();
    expect(g.matches).toEqual(deck.cards.filter((_, i) => i % 2 === 0).map((c) => c.id));
    expect(progressLabel(g)).toBe(`${deck.cards.length}/${deck.cards.length}`);
  });

  it("po konci už další hlas nic nezmění", () => {
    let g = startGame(deck);
    for (const _ of deck.cards) g = vote(g, "like");
    expect(vote(g, "like")).toEqual(g);
  });

  it("Hrát znovu vynuluje počítadlo a začne od první karty", () => {
    let g = startGame(deck);
    for (const _ of deck.cards) g = vote(g, "like");
    const again = restartGame(g);
    expect(again.index).toBe(0);
    expect(again.matches).toEqual([]);
    expect(again.deckId).toBe(deck.id);
    expect(currentCardId(again)).toBe(deck.cards[0].id);
    expect(progressLabel(again)).toBe(`1/${deck.cards.length}`);
  });
});

describe("tvar slova match", () => {
  it("skloňuje podle počtu", () => {
    expect(matchWord(0)).toBe("matchů");
    expect(matchWord(1)).toBe("match");
    expect(matchWord(2)).toBe("matche");
    expect(matchWord(4)).toBe("matche");
    expect(matchWord(5)).toBe("matchů");
    expect(matchWord(10)).toBe("matchů");
  });
});
