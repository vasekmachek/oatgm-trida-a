import { describe, expect, it } from "vitest";
import {
  STORAGE_KEY,
  getDeckMatches,
  loadMatches,
  parseMatches,
  saveDeckMatches,
  type KeyValueStorage,
} from "../src/storage";

// Náhrada localStorage, která přežije „znovunačtení stránky“.
function fakeStorage(): KeyValueStorage & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
  };
}

describe("ukládání matchů", () => {
  it("používá klíč oaswipe-matches", () => {
    expect(STORAGE_KEY).toBe("oaswipe-matches");
  });

  it("matche se uloží a po načtení jsou zpátky", () => {
    const s = fakeStorage();
    saveDeckMatches(s, "jidlo", ["jidlo-pizza", "jidlo-sushi"]);
    expect(JSON.parse(s.data.get(STORAGE_KEY)!)).toEqual({ jidlo: ["jidlo-pizza", "jidlo-sushi"] });

    const afterReload = loadMatches(s);
    expect(getDeckMatches(afterReload, "jidlo")).toEqual(["jidlo-pizza", "jidlo-sushi"]);
  });

  it("každý balíček má své matche, které se nemíchají", () => {
    const s = fakeStorage();
    saveDeckMatches(s, "vylet", ["vylet-zoo"]);
    saveDeckMatches(s, "akce", ["akce-karaoke", "akce-film"]);
    saveDeckMatches(s, "vylet", ["vylet-hory"]);
    const store = loadMatches(s);
    expect(getDeckMatches(store, "vylet")).toEqual(["vylet-hory"]);
    expect(getDeckMatches(store, "akce")).toEqual(["akce-karaoke", "akce-film"]);
    expect(getDeckMatches(store, "jidlo")).toEqual([]);
  });

  it("prázdné úložiště vrátí prázdný objekt", () => {
    expect(loadMatches(fakeStorage())).toEqual({});
  });

  it("poškozená data nespadnou", () => {
    expect(parseMatches("{nesmysl")).toEqual({});
    expect(parseMatches("[1,2]")).toEqual({});
    expect(parseMatches("null")).toEqual({});
    expect(parseMatches('{"jidlo":"x","akce":["a",3]}')).toEqual({ akce: ["a"] });
  });

  it("nespadne, když úložiště nejde použít", () => {
    const broken: KeyValueStorage = {
      getItem: () => {
        throw new Error("zakázáno");
      },
      setItem: () => {
        throw new Error("plno");
      },
    };
    expect(loadMatches(broken)).toEqual({});
    expect(saveDeckMatches(broken, "jidlo", ["jidlo-pizza"])).toEqual({ jidlo: ["jidlo-pizza"] });
  });
});
