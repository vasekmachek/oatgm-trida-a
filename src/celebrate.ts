// Animace „It's a match!“ po swipu doprava.
import { currentCardId, vote, type Choice, type GameState } from "./game";

/** Jak dlouho nápis visí na obrazovce (ms). */
export const MATCH_SHOW_MS = 1000;

/** Text nápisu. */
export const MATCH_TEXT = "It's a match! 🎉";

export interface Celebration {
  emoji: string;
  title: string;
  text: string;
}

/** Ohodnotí kartu a řekne, jestli se má ukázat nápis „It's a match!“ (jen při swipu doprava). */
export function voteWithCelebration(
  state: GameState,
  deck: { cards: { id: string; emoji: string; title: string }[] },
  choice: Choice,
): { state: GameState; celebration: Celebration | null } {
  const id = currentCardId(state);
  const next = vote(state, choice);
  if (choice !== "like" || id === null) return { state: next, celebration: null };
  const card = deck.cards.find((c) => c.id === id);
  if (!card) return { state: next, celebration: null };
  return { state: next, celebration: { emoji: card.emoji, title: MATCH_TEXT, text: card.title } };
}
