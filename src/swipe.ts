// Výpočty pro tažení karty prstem.

import type { Choice } from "./game";

/** Jak daleko je potřeba kartu táhnout, aby se počítala (v pixelech). */
export function swipeThreshold(cardWidth: number): number {
  return Math.max(60, Math.min(120, cardWidth * 0.3));
}

/** Rozhodne, jestli tažení stačilo: doprava = like, doleva = nope, jinak null. */
export function swipeChoice(dx: number, cardWidth: number): Choice | null {
  const limit = swipeThreshold(cardWidth);
  if (dx >= limit) return "like";
  if (dx <= -limit) return "nope";
  return null;
}

/** Natočení karty při tažení, nejvýš ±15 stupňů. */
export function dragRotation(dx: number, cardWidth: number): number {
  if (cardWidth <= 0) return 0;
  const deg = (dx / cardWidth) * 20;
  return Math.max(-15, Math.min(15, deg));
}

/** Jak moc je vidět razítko ANO/NE (0 až 1). */
export function stampOpacity(dx: number, cardWidth: number): number {
  const limit = swipeThreshold(cardWidth);
  return Math.min(1, Math.abs(dx) / limit);
}
