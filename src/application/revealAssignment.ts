import { DomainError } from "@/domain/errors";
import { assertValidPin } from "@/domain/pin";
import {
  claimParticipant,
  findParticipant,
  isClaimed,
  isLocked,
  receiverOf,
  recordFailedPinAttempt,
  remainingPinAttempts,
  type Room,
} from "@/domain/room";
import { ApplicationError } from "./errors";
import { loadRoom } from "./loadRoom";
import type { PinHasher, RoomRepository } from "./ports";

export interface RevealAssignmentRequest {
  roomId: string;
  participantId: string;
  pin: string;
}

export interface RevealedAssignment {
  giverName: string;
  receiverName: string;
}

interface Dependencies {
  rooms: RoomRepository;
  pinHasher: PinHasher;
}

/**
 * The first reveal claims the name with the given PIN; later reveals must present the same PIN.
 */
export const revealAssignmentUseCase =
  ({ rooms, pinHasher }: Dependencies) =>
  async (request: RevealAssignmentRequest): Promise<RevealedAssignment> => {
    const room = await loadRoom(rooms, request.roomId);
    const { participantId, pin } = request;
    findParticipant(room, participantId);
    assertValidPin(pin);
    assertNotLocked(room, participantId);

    if (!isClaimed(room, participantId)) {
      const claimed = claimParticipant(room, participantId, await pinHasher.hash(pin));
      await rooms.save(claimed);
      return assignmentOf(claimed, participantId);
    }

    const pinHash = findParticipant(room, participantId).pinHash as string;
    if (!(await pinHasher.verify(pin, pinHash))) {
      const afterFailure = recordFailedPinAttempt(room, participantId);
      await rooms.save(afterFailure);
      assertNotLocked(afterFailure, participantId);
      throw new ApplicationError(
        "WRONG_PIN",
        "PIN hatalı.",
        remainingPinAttempts(afterFailure, participantId),
      );
    }

    return assignmentOf(room, participantId);
  };

function assertNotLocked(room: Room, participantId: string): void {
  if (isLocked(room, participantId)) {
    throw new DomainError(
      "PARTICIPANT_LOCKED",
      "Çok fazla hatalı PIN denendi. Organizatörden sıfırlamasını iste.",
    );
  }
}

function assignmentOf(room: Room, participantId: string): RevealedAssignment {
  return {
    giverName: findParticipant(room, participantId).name,
    receiverName: receiverOf(room, participantId).name,
  };
}
