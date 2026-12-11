import { describe, expect, it } from "vitest";
import {
  AVATARS,
  DEFAULT_TITLE,
  NICK_KEY,
  NICK_MAX,
  cleanNick,
  loadNick,
  parseNick,
  resultTitle,
  saveNick,
  type NickStorage,
} from "../src/nick";
import { STORAGE_KEY } from "../src/storage";

function fakeStorage(): NickStorage & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}

describe("přezdívka", () => {
  it("používá vlastní klíč a nemíchá se s matchi", () => {
    expect(NICK_KEY).toBe("oaswipe-nick");
    const s = fakeStorage();
    saveNick(s, "Kuba", "🦊");
    expect(s.data.has(STORAGE_KEY)).toBe(false);
  });

  it("přezdívka a emoji se uloží a po načtení jsou zpátky", () => {
    const s = fakeStorage();
    saveNick(s, "Kuba", "🐼");
    expect(JSON.parse(s.data.get(NICK_KEY)!)).toEqual({ nick: "Kuba", emoji: "🐼" });
    expect(loadNick(s)).toEqual({ nick: "Kuba", emoji: "🐼" });
  });

  it("má 6 emoji na výběr a neznámé emoji nahradí prvním", () => {
    expect(AVATARS).toHaveLength(6);
    expect(saveNick(fakeStorage(), "Eva", "💀")).toEqual({ nick: "Eva", emoji: AVATARS[0] });
  });

  it("dlouhou přezdívku zkrátí na 20 znaků", () => {
    const s = fakeStorage();
    const saved = saveNick(s, "A".repeat(30), "🐸");
    expect(saved?.nick).toHaveLength(NICK_MAX);
    expect(loadNick(s)?.nick).toBe("A".repeat(20));
  });

  it("ořízne mezery a nerozdělí emoji", () => {
    expect(cleanNick("  Kuba  ")).toBe("Kuba");
    expect(Array.from(cleanNick("🦊".repeat(25)))).toHaveLength(20);
  });

  it("prázdnou přezdívku neuloží a starou smaže", () => {
    const s = fakeStorage();
    expect(saveNick(s, "   ", "🦊")).toBeNull();
    expect(s.data.has(NICK_KEY)).toBe(false);
    saveNick(s, "Kuba", "🦊");
    saveNick(s, "", "🦊");
    expect(s.data.has(NICK_KEY)).toBe(false);
    expect(loadNick(s)).toBeNull();
  });

  it("poškozená data nespadnou", () => {
    expect(parseNick("{nesmysl")).toBeNull();
    expect(parseNick("null")).toBeNull();
    expect(parseNick('{"nick":5}')).toBeNull();
    expect(parseNick('{"nick":"Eva"}')).toEqual({ nick: "Eva", emoji: AVATARS[0] });
  });

  it("nespadne, když úložiště nejde použít", () => {
    const broken: NickStorage = {
      getItem: () => {
        throw new Error("zakázáno");
      },
      setItem: () => {
        throw new Error("plno");
      },
    };
    expect(loadNick(broken)).toBeNull();
    expect(saveNick(broken, "Kuba", "🐯")).toEqual({ nick: "Kuba", emoji: "🐯" });
  });
});

describe("nadpis přehledu matchů", () => {
  it("s přezdívkou ukáže jméno hráče", () => {
    expect(resultTitle({ nick: "Kuba", emoji: "🦊" })).toBe("Matche hráče 🦊 Kuba");
  });

  it("bez přezdívky ukáže původní nadpis", () => {
    expect(resultTitle(null)).toBe(DEFAULT_TITLE);
    expect(DEFAULT_TITLE).toBe("Tvoje matche");
  });
});
