export interface Assignment {
  giverName: string;
  receiverName: string;
}

export type DrawPhase = "idle" | "shuffling" | "paper" | "opened";

export interface DrawState {
  phase: DrawPhase;
  assignment: Assignment | null;
  shuffleDone: boolean;
  error: string | null;
}

export type DrawEvent =
  | { type: "start" }
  | { type: "answerArrived"; assignment: Assignment }
  | { type: "shuffleFinished" }
  | { type: "openPaper" }
  | { type: "failed"; message: string }
  | { type: "close" };

export const initialDrawState: DrawState = {
  phase: "idle",
  assignment: null,
  shuffleDone: false,
  error: null,
};

export function drawFlow(state: DrawState, event: DrawEvent): DrawState {
  switch (event.type) {
    case "start":
      return { ...initialDrawState, phase: "shuffling" };
    case "answerArrived":
      return handOverWhenReady({ ...state, assignment: event.assignment });
    case "shuffleFinished":
      return handOverWhenReady({ ...state, shuffleDone: true });
    case "openPaper":
      return state.phase === "paper" ? { ...state, phase: "opened" } : state;
    case "failed":
      return { ...initialDrawState, error: event.message };
    case "close":
      return initialDrawState;
  }
}

function handOverWhenReady(state: DrawState): DrawState {
  if (state.phase !== "shuffling" || !state.assignment || !state.shuffleDone) return state;
  return { ...state, phase: "paper" };
}
