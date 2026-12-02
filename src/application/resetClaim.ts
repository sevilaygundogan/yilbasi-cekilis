import { isOrganizer, resetClaim } from "@/domain/room";
import { ApplicationError } from "./errors";
import { loadRoom } from "./loadRoom";
import type { RoomRepository } from "./ports";

export interface ResetClaimRequest {
  roomId: string;
  organizerKey: string;
  participantId: string;
}

export const resetClaimUseCase =
  ({ rooms }: { rooms: RoomRepository }) =>
  async (request: ResetClaimRequest): Promise<void> => {
    const room = await loadRoom(rooms, request.roomId);
    if (!isOrganizer(room, request.organizerKey)) {
      throw new ApplicationError("NOT_ORGANIZER", "Bu işlem için organizatör linki gerekli.");
    }
    await rooms.save(resetClaim(room, request.participantId));
  };
