import { describe, expect, it } from "vitest";
import { drawGiftAssignments } from "./drawGiftAssignments";
import { DomainError } from "./errors";

const seededRandomIndex = (seed: number) => {
  let state = seed;
  return (exclusiveMax: number) => {
    state = (state * 1103515245 + 12345) % 2 ** 31;
    return state % exclusiveMax;
  };
};

describe("drawGiftAssignments", () => {
  const people = ["ayse", "mehmet", "zeynep", "can", "elif"];

  it("gives every participant exactly one person to buy a gift for", () => {
    const assignments = drawGiftAssignments(people, seededRandomIndex(1));

    expect([...assignments.keys()].sort()).toEqual([...people].sort());
    expect([...assignments.values()].sort()).toEqual([...people].sort());
  });

  it("never assigns a participant to themselves", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const assignments = drawGiftAssignments(people, seededRandomIndex(seed));
      for (const [giver, receiver] of assignments) {
        expect(receiver).not.toBe(giver);
      }
    }
  });

  it("produces different pairings for different random sources", () => {
    const outcomes = new Set<string>();
    for (let seed = 1; seed <= 50; seed++) {
      outcomes.add(JSON.stringify([...drawGiftAssignments(people, seededRandomIndex(seed))]));
    }
    expect(outcomes.size).toBeGreaterThan(5);
  });

  it("refuses to draw with fewer than three participants", () => {
    expect(() => drawGiftAssignments(["ayse", "mehmet"], seededRandomIndex(1))).toThrow(DomainError);
  });
});
