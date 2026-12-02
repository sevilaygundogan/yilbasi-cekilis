import { describe, expect, it } from "vitest";
import { drawFlow, initialDrawState, type DrawState } from "./drawFlow";

const assignment = { giverName: "Ayşe", receiverName: "Can" };
const run = (...events: Parameters<typeof drawFlow>[1][]): DrawState =>
  events.reduce(drawFlow, initialDrawState);

describe("drawFlow", () => {
  it("starts idle", () => {
    expect(initialDrawState.phase).toBe("idle");
  });

  it("keeps shuffling until both the animation and the answer are ready", () => {
    expect(run({ type: "start" }).phase).toBe("shuffling");
    expect(run({ type: "start" }, { type: "answerArrived", assignment }).phase).toBe("shuffling");
    expect(run({ type: "start" }, { type: "shuffleFinished" }).phase).toBe("shuffling");
  });

  it("hands over the folded paper once both are ready, in any order", () => {
    const answerFirst = run({ type: "start" }, { type: "answerArrived", assignment }, { type: "shuffleFinished" });
    const animationFirst = run({ type: "start" }, { type: "shuffleFinished" }, { type: "answerArrived", assignment });

    expect(answerFirst).toMatchObject({ phase: "paper", assignment });
    expect(animationFirst).toMatchObject({ phase: "paper", assignment });
  });

  it("reveals the name only after the paper is opened", () => {
    const state = run(
      { type: "start" },
      { type: "answerArrived", assignment },
      { type: "shuffleFinished" },
      { type: "openPaper" },
    );
    expect(state.phase).toBe("opened");
  });

  it("ignores opening before a paper exists", () => {
    expect(run({ type: "start" }, { type: "openPaper" }).phase).toBe("shuffling");
  });

  it("stops and shows the problem when the draw fails", () => {
    const state = run({ type: "start" }, { type: "failed", message: "PIN hatalı." });
    expect(state).toMatchObject({ phase: "idle", error: "PIN hatalı." });
  });

  it("clears a previous error when starting again", () => {
    const state = run({ type: "start" }, { type: "failed", message: "x" }, { type: "start" });
    expect(state.error).toBeNull();
  });

  it("folds the paper away again on close", () => {
    const state = run(
      { type: "start" },
      { type: "answerArrived", assignment },
      { type: "shuffleFinished" },
      { type: "openPaper" },
      { type: "close" },
    );
    expect(state).toEqual(initialDrawState);
  });
});
