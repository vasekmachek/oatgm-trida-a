// Herní logika: jedna hra = průchod jedním balíčkem.

export type Choice = "like" | "nope";

export interface GameState {
  deckId: string;
  cardIds: string[];
  index: number;
  matches: string[];
}

/** Začne novou hru od první karty balíčku. */
export function startGame(deck: { id: string; cards: { id: string }[] }): GameState {
  return { deckId: deck.id, cardIds: deck.cards.map((c) => c.id), index: 0, matches: [] };
}

/** Hrát znovu: stejný balíček, počítadlo na nule, žádné matche. */
export function restartGame(state: GameState): GameState {
  return { ...state, index: 0, matches: [] };
}

/** Je už za poslední kartou? */
export function isFinished(state: GameState): boolean {
  return state.index >= state.cardIds.length;
}

/** ID karty, která je právě na řadě (nebo null na konci). */
export function currentCardId(state: GameState): string | null {
  return isFinished(state) ? null : state.cardIds[state.index];
}

/** Ohodnotí aktuální kartu. Doprava (like) ji přidá do matchů. */
export function vote(state: GameState, choice: Choice): GameState {
  const id = currentCardId(state);
  if (id === null) return state;
  const matches = choice === "like" ? [...state.matches, id] : state.matches;
  return { ...state, index: state.index + 1, matches };
}

/** Počítadlo typu „3/10“ – číslo karty, která je na řadě. */
export function progressLabel(state: GameState): string {
  const total = state.cardIds.length;
  const current = Math.min(state.index + 1, total);
  return `${current}/${total}`;
}

/** Správný tvar slova: 1 match, 2 matche, 5 matchů. */
export function matchWord(count: number): string {
  if (count === 1) return "match";
  if (count >= 2 && count <= 4) return "matche";
  return "matchů";
}
