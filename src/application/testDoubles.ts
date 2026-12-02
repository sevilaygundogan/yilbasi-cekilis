import type { Room } from "@/domain/room";
import type { Clock, IdentityGenerator, PinHasher, RoomRepository } from "./ports";

export class FakeRoomRepository implements RoomRepository {
  readonly rooms = new Map<string, Room>();

  async findById(id: string): Promise<Room | null> {
    return this.rooms.get(id) ?? null;
  }

  async save(room: Room): Promise<void> {
    this.rooms.set(room.id, room);
  }
}

export const fakePinHasher: PinHasher = {
  hash: async (pin) => `hashed:${pin}`,
  verify: async (pin, hash) => hash === `hashed:${pin}`,
};

export const sequentialIdentities = (): IdentityGenerator => {
  let participant = 0;
  return {
    roomId: () => "room-1",
    organizerKey: () => "organizer-key",
    participantId: () => `p${++participant}`,
  };
};

export const fixedClock = (iso = "2026-12-01T10:00:00.000Z"): Clock => ({
  now: () => new Date(iso),
});

export const firstIndex = () => 0;
