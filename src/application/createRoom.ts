import type { RandomIndex } from "@/domain/drawGiftAssignments";
import { createRoom } from "@/domain/room";
import type { Clock, IdentityGenerator, RoomRepository } from "./ports";

export interface CreateRoomRequest {
  title: string;
  participantNames: readonly string[];
}

export interface CreateRoomResponse {
  roomId: string;
  organizerKey: string;
}

interface Dependencies {
  rooms: RoomRepository;
  identities: IdentityGenerator;
  clock: Clock;
  randomIndex: RandomIndex;
}

export const createRoomUseCase =
  ({ rooms, identities, clock, randomIndex }: Dependencies) =>
  async (request: CreateRoomRequest): Promise<CreateRoomResponse> => {
    const room = createRoom({
      id: identities.roomId(),
      title: request.title,
      participantNames: request.participantNames,
      organizerKey: identities.organizerKey(),
      createdAt: clock.now().toISOString(),
      newParticipantId: () => identities.participantId(),
      randomIndex,
    });
    await rooms.save(room);
    return { roomId: room.id, organizerKey: room.organizerKey };
  };
