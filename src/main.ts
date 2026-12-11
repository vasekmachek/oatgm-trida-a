// Jen napojení na stránku. Logika je v decks.ts, game.ts, storage.ts a swipe.ts.
import "./style.css";
import { APP } from "./app";
import { DECKS, cardsByIds, findDeck, type Deck } from "./decks";
import {
  currentCardId,
  isFinished,
  matchWord,
  progressLabel,
  restartGame,
  startGame,
  type Choice,
  type GameState,
} from "./game";
import { getDeckMatches, loadMatches, saveDeckMatches, type KeyValueStorage, type MatchStore } from "./storage";
import { dragRotation, stampOpacity, swipeChoice } from "./swipe";
import { AVATARS, loadNick, resultTitle, saveNick, type NickStorage } from "./nick";
import { MATCH_SHOW_MS, voteWithCelebration, type Celebration } from "./celebrate";

const $ = <T extends HTMLElement>(sel: string) => document.querySelector<T>(sel)!;

// Úložiště: když localStorage nejde (soukromý režim), použijeme paměť.
function getStorage(): KeyValueStorage & NickStorage {
  try {
    const s = window.localStorage;
    s.getItem("x");
    return s;
  } catch {
    const mem = new Map<string, string>();
    return {
      getItem: (k) => mem.get(k) ?? null,
      setItem: (k, v) => void mem.set(k, v),
      removeItem: (k) => void mem.delete(k),
    };
  }
}

const storage = getStorage();
let saved: MatchStore = loadMatches(storage);
let game: GameState | null = null;
let deck: Deck | null = null;
let busy = false;

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const screens = {
  home: $("#screen-home"),
  swipe: $("#screen-swipe"),
  result: $("#screen-result"),
};
const headings = {
  home: $("#home-title"),
  swipe: $("#swipe-title"),
  result: $("#result-title"),
};
const card = $<HTMLElement>("#card");

function show(name: keyof typeof screens) {
  for (const [key, el] of Object.entries(screens)) el.hidden = key !== name;
  document.body.dataset.screen = name;
  window.scrollTo(0, 0);
  headings[name].focus({ preventScroll: true });
}

// ---------- Úvod ----------
$("#name").textContent = APP.name;
$("#tagline").textContent = APP.tagline;

// Přezdívka a avatar
let nick = loadNick(storage);
let avatar: string = nick?.emoji ?? AVATARS[0];
const nickInput = $<HTMLInputElement>("#nick-input");
nickInput.value = nick?.nick ?? "";
nickInput.addEventListener("input", () => {
  nick = saveNick(storage, nickInput.value, avatar);
});

const avatarList = $("#avatar-list");
const avatarBtns = AVATARS.map((emoji) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "avatar-btn";
  btn.setAttribute("role", "radio");
  btn.setAttribute("aria-label", `Avatar ${emoji}`);
  btn.textContent = emoji;
  btn.addEventListener("click", () => selectAvatar(emoji, false));
  btn.addEventListener("keydown", (e) => {
    const i = AVATARS.indexOf(emoji);
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % AVATARS.length;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + AVATARS.length) % AVATARS.length;
    if (next < 0) return;
    e.preventDefault();
    selectAvatar(AVATARS[next], true);
  });
  avatarList.append(btn);
  return btn;
});

function selectAvatar(emoji: string, focus: boolean) {
  avatar = emoji;
  avatarBtns.forEach((b, i) => {
    const on = AVATARS[i] === emoji;
    b.setAttribute("aria-checked", String(on));
    b.tabIndex = on ? 0 : -1;
    if (on && focus) b.focus();
  });
  nick = saveNick(storage, nickInput.value, avatar);
}
selectAvatar(avatar, false);

function renderHome() {
  const list = $("#deck-list");
  list.replaceChildren();
  for (const d of DECKS) {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "deck-btn";
    btn.dataset.deck = d.id;

    const emoji = document.createElement("span");
    emoji.className = "deck-emoji";
    emoji.setAttribute("aria-hidden", "true");
    emoji.textContent = d.emoji;

    const body = document.createElement("span");
    body.className = "deck-body";
    const title = document.createElement("strong");
    title.textContent = d.title;
    const sub = document.createElement("span");
    sub.className = "deck-sub";
    sub.textContent = `${d.subtitle} · ${d.cards.length} karet`;
    body.append(title, sub);

    btn.append(emoji, body);
    btn.addEventListener("click", () => play(d));
    li.append(btn);

    const count = getDeckMatches(saved, d.id).length;
    if (count > 0) {
      const link = document.createElement("button");
      link.type = "button";
      link.className = "saved-btn";
      link.textContent = `💚 Uložené: ${count} ${matchWord(count)}`;
      link.addEventListener("click", () => showResult(d, getDeckMatches(saved, d.id)));
      li.append(link);
    }
    list.append(li);
  }
}

// ---------- Swipování ----------
function play(d: Deck) {
  deck = d;
  game = startGame(d);
  $("#swipe-title").textContent = `${d.emoji} ${d.title}`;
  renderCard();
  show("swipe");
}

function renderCard() {
  if (!game || !deck) return;
  if (isFinished(game)) {
    saved = saveDeckMatches(storage, deck.id, game.matches);
    showResult(deck, game.matches);
    return;
  }
  const c = deck.cards.find((x) => x.id === currentCardId(game!))!;
  $("#card-emoji").textContent = c.emoji;
  $("#card-title").textContent = c.title;
  $("#card-text").textContent = c.text;
  $("#counter").textContent = progressLabel(game);
  $("#progress-bar").style.width = `${(game.index / game.cardIds.length) * 100}%`;
  resetCard();
  if (!reduceMotion) {
    card.classList.remove("enter");
    void card.offsetWidth; // restart animace
    card.classList.add("enter");
  }
}

function resetCard() {
  card.style.transition = "";
  card.style.transform = "";
  card.style.setProperty("--like-o", "0");
  card.style.setProperty("--nope-o", "0");
}

function decide(choice: Choice) {
  if (!game || busy || isFinished(game)) return;
  busy = true;
  const dir = choice === "like" ? 1 : -1;
  card.style.setProperty(choice === "like" ? "--like-o" : "--nope-o", "1");
  const finish = () => {
    const res = voteWithCelebration(game!, deck!, choice);
    game = res.state;
    busy = false;
    if (res.celebration) showMatchPop(res.celebration);
    renderCard();
  };
  if (reduceMotion) {
    finish();
    return;
  }
  card.style.transition = "transform 320ms ease-in, opacity 320ms ease-in";
  card.style.transform = `translateX(${dir * window.innerWidth}px) rotate(${dir * 25}deg)`;
  window.setTimeout(finish, 300);
}

// Nápis „It's a match!“
const matchPop = $("#match-pop");
let matchPopTimer = 0;
function showMatchPop(c: Celebration) {
  $("#match-pop-emoji").textContent = c.emoji;
  $("#match-pop-title").textContent = c.title;
  $("#match-pop-text").textContent = c.text;
  window.clearTimeout(matchPopTimer);
  matchPop.hidden = true;
  void matchPop.offsetWidth; // restart animace
  matchPop.hidden = false;
  matchPopTimer = window.setTimeout(() => (matchPop.hidden = true), MATCH_SHOW_MS);
}

$("#btn-like").addEventListener("click", () => decide("like"));
$("#btn-nope").addEventListener("click", () => decide("nope"));
$("#swipe-back").addEventListener("click", () => {
  renderHome();
  show("home");
});

document.addEventListener("keydown", (e) => {
  if (screens.swipe.hidden) return;
  if (e.key === "ArrowRight") {
    e.preventDefault();
    decide("like");
  } else if (e.key === "ArrowLeft") {
    e.preventDefault();
    decide("nope");
  }
});

// Tažení prstem nebo myší
let startX = 0;
let dx = 0;
let dragging = false;

card.addEventListener("pointerdown", (e) => {
  if (busy) return;
  dragging = true;
  startX = e.clientX;
  dx = 0;
  card.setPointerCapture(e.pointerId);
  card.style.transition = "none";
  card.classList.remove("enter");
});

card.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  dx = e.clientX - startX;
  const w = card.offsetWidth;
  card.style.transform = `translateX(${dx}px) rotate(${dragRotation(dx, w)}deg)`;
  const o = stampOpacity(dx, w);
  card.style.setProperty("--like-o", dx > 0 ? String(o) : "0");
  card.style.setProperty("--nope-o", dx < 0 ? String(o) : "0");
});

function endDrag() {
  if (!dragging) return;
  dragging = false;
  const choice = swipeChoice(dx, card.offsetWidth);
  if (choice) {
    decide(choice);
  } else {
    card.style.transition = "transform 250ms cubic-bezier(.2,.8,.3,1.2)";
    card.style.transform = "";
    card.style.setProperty("--like-o", "0");
    card.style.setProperty("--nope-o", "0");
  }
}
card.addEventListener("pointerup", endDrag);
card.addEventListener("pointercancel", endDrag);

// ---------- Přehled matchů ----------
function showResult(d: Deck, ids: string[]) {
  deck = d;
  const cards = cardsByIds(d, ids);
  $("#result-deck").textContent = `${d.emoji} ${d.title}`;
  $("#result-title").textContent = resultTitle(nick);
  $("#result-summary").textContent = `Máš ${cards.length} ${matchWord(cards.length)} z ${d.cards.length} karet.`;
  const list = $("#match-list");
  list.replaceChildren(
    ...cards.map((c) => {
      const li = document.createElement("li");
      const e = document.createElement("span");
      e.className = "match-emoji";
      e.setAttribute("aria-hidden", "true");
      e.textContent = c.emoji;
      const body = document.createElement("span");
      const t = document.createElement("strong");
      t.textContent = c.title;
      const p = document.createElement("span");
      p.className = "match-text";
      p.textContent = c.text;
      body.append(t, p);
      li.append(e, body);
      return li;
    }),
  );
  $("#no-matches").hidden = cards.length > 0;
  show("result");
}

$("#btn-again").addEventListener("click", () => {
  if (!deck) return;
  const d = findDeck(deck.id)!;
  game = game && game.deckId === d.id ? restartGame(game) : startGame(d);
  deck = d;
  $("#swipe-title").textContent = `${d.emoji} ${d.title}`;
  renderCard();
  show("swipe");
});

$("#btn-home").addEventListener("click", () => {
  renderHome();
  show("home");
});

renderHome();
document.body.dataset.screen = "home";
