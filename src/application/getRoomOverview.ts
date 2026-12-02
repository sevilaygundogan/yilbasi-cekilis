import { isClaimed, isLocked, isOrganizer } from "@/domain/room";
import { loadRoom } from "./loadRoom";
import type { RoomRepository } from "./ports";

export interface GetRoomOverviewRequest {
  roomId: string;
  organizerKey?: string;
}

export interface ParticipantSummary {
  id: string;
  name: string;
  claimed: boolean;
  locked: boolean;
}

/** Everything anyone with the room link may see — never the pairings. */
export interface RoomOverview {
  id: string;
  title: string;
  createdAt: string;
  isOrganizer: boolean;
  participants: ParticipantSummary[];
}

export const getRoomOverviewUseCase =
  ({ rooms }: { rooms: RoomRepository }) =>
  async (request: GetRoomOverviewRequest): Promise<RoomOverview> => {
    const room = await loadRoom(rooms, request.roomId);
    return {
      id: room.id,
      title: room.title,
      createdAt: room.createdAt,
      isOrganizer: isOrganizer(room, request.organizerKey),
      participants: room.participants.map((p) => ({
        id: p.id,
        name: p.name,
        claimed: isClaimed(room, p.id),
        locked: isLocked(room, p.id),
      })),
    };
  };
