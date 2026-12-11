import { describe, expect, it } from "vitest";
import { dragRotation, stampOpacity, swipeChoice, swipeThreshold } from "../src/swipe";

describe("swipování", () => {
  it("hranice je 30 % šířky, ale mezi 60 a 120 px", () => {
    expect(swipeThreshold(300)).toBe(90);
    expect(swipeThreshold(100)).toBe(60);
    expect(swipeThreshold(1000)).toBe(120);
  });

  it("dost daleko doprava = chci", () => {
    expect(swipeChoice(100, 300)).toBe("like");
  });

  it("dost daleko doleva = nechci", () => {
    expect(swipeChoice(-100, 300)).toBe("nope");
  });

  it("malé posunutí se nepočítá", () => {
    expect(swipeChoice(40, 300)).toBeNull();
    expect(swipeChoice(-40, 300)).toBeNull();
    expect(swipeChoice(0, 300)).toBeNull();
  });

  it("natočení karty je omezené na ±15°", () => {
    expect(dragRotation(0, 300)).toBe(0);
    expect(dragRotation(75, 300)).toBe(5);
    expect(dragRotation(5000, 300)).toBe(15);
    expect(dragRotation(-5000, 300)).toBe(-15);
    expect(dragRotation(50, 0)).toBe(0);
  });

  it("razítko se postupně objeví až do plné viditelnosti", () => {
    expect(stampOpacity(0, 300)).toBe(0);
    expect(stampOpacity(45, 300)).toBe(0.5);
    expect(stampOpacity(-200, 300)).toBe(1);
  });
});
