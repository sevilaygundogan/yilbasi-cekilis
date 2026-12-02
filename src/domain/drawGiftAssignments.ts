import { DomainError } from "./errors";

/** Returns an integer in [0, exclusiveMax). Supplied from the outside so the domain stays pure. */
export type RandomIndex = (exclusiveMax: number) => number;

export const MIN_PARTICIPANTS = 3;

/**
 * Pairs every giver with exactly one receiver so that nobody draws themselves.
 * Uses Fisher–Yates with rejection sampling, which is uniform over all valid pairings.
 */
export function drawGiftAssignments(
  participantIds: readonly string[],
  randomIndex: RandomIndex,
): ReadonlyMap<string, string> {
  if (participantIds.length < MIN_PARTICIPANTS) {
    throw new DomainError(
      "NOT_ENOUGH_PARTICIPANTS",
      `Çekiliş için en az ${MIN_PARTICIPANTS} kişi gerekli.`,
    );
  }

  let receivers: string[];
  do {
    receivers = shuffle(participantIds, randomIndex);
  } while (receivers.some((receiver, index) => receiver === participantIds[index]));

  return new Map(participantIds.map((giver, index) => [giver, receivers[index]]));
}

function shuffle(items: readonly string[], randomIndex: RandomIndex): string[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
