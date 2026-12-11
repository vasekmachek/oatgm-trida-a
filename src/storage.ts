// Ukládání matchů do telefonu (localStorage).

export const STORAGE_KEY = "oaswipe-matches";

/** Pro každý balíček seznam ID karet poslaných doprava. */
export type MatchStore = Record<string, string[]>;

/** Stačí nám tahle část rozhraní localStorage, v testech ji nahradíme. */
export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** Bezpečně přečte uložený text. Poškozená data ignoruje. */
export function parseMatches(raw: string | null): MatchStore {
  if (!raw) return {};
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object" || Array.isArray(data)) return {};
    const store: MatchStore = {};
    for (const [deckId, ids] of Object.entries(data as Record<string, unknown>)) {
      if (Array.isArray(ids)) store[deckId] = ids.filter((x): x is string => typeof x === "string");
    }
    return store;
  } catch {
    return {};
  }
}

export function loadMatches(storage: KeyValueStorage): MatchStore {
  try {
    return parseMatches(storage.getItem(STORAGE_KEY));
  } catch {
    return {};
  }
}

/** Uloží matche jednoho balíčku, ostatní balíčky nechá být. */
export function saveDeckMatches(storage: KeyValueStorage, deckId: string, ids: string[]): MatchStore {
  const store = { ...loadMatches(storage), [deckId]: [...ids] };
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Úložiště může být plné nebo zakázané – aplikace poběží dál.
  }
  return store;
}

export function getDeckMatches(store: MatchStore, deckId: string): string[] {
  return store[deckId] ?? [];
}
