// Přezdívka a emoji avatar uložené jen v tomhle telefonu.
import type { KeyValueStorage } from "./storage";

export const NICK_KEY = "oaswipe-nick";
export const NICK_MAX = 20;
export const AVATARS = ["🦊", "🐼", "🐸", "🦄", "🐙", "🐯"] as const;
export const DEFAULT_TITLE = "Tvoje matche";

export interface Nick {
  nick: string;
  emoji: string;
}

/** Úložiště, které umí i mazat (localStorage to umí). */
export type NickStorage = KeyValueStorage & { removeItem?(key: string): void };

/** Ořízne mezery a zkrátí na max. 20 znaků (emoji se nerozdělí). */
export function cleanNick(raw: string): string {
  return Array.from(raw.trim().replace(/\s+/g, " ")).slice(0, NICK_MAX).join("").trim();
}

export function cleanEmoji(raw: string): string {
  return (AVATARS as readonly string[]).includes(raw) ? raw : AVATARS[0];
}

export function parseNick(raw: string | null): Nick | null {
  if (!raw) return null;
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object") return null;
    const { nick, emoji } = data as Record<string, unknown>;
    if (typeof nick !== "string") return null;
    const clean = cleanNick(nick);
    if (!clean) return null;
    return { nick: clean, emoji: cleanEmoji(typeof emoji === "string" ? emoji : "") };
  } catch {
    return null;
  }
}

export function loadNick(storage: KeyValueStorage): Nick | null {
  try {
    return parseNick(storage.getItem(NICK_KEY));
  } catch {
    return null;
  }
}

/** Uloží přezdívku. Prázdnou neuloží a případnou starou smaže. */
export function saveNick(storage: NickStorage, nick: string, emoji: string): Nick | null {
  const clean = cleanNick(nick);
  try {
    if (!clean) {
      storage.removeItem?.(NICK_KEY);
      return null;
    }
    const value: Nick = { nick: clean, emoji: cleanEmoji(emoji) };
    storage.setItem(NICK_KEY, JSON.stringify(value));
    return value;
  } catch {
    return clean ? { nick: clean, emoji: cleanEmoji(emoji) } : null;
  }
}

/** Nadpis přehledu matchů. */
export function resultTitle(nick: Nick | null): string {
  return nick && nick.nick ? `Matche hráče ${nick.emoji} ${nick.nick}` : DEFAULT_TITLE;
}
