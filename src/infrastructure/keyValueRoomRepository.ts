import type { RoomRepository } from "@/application/ports";
import type { Room } from "@/domain/room";
import type { KeyValueStore } from "./keyValueStore";

/** Rooms disappear on their own after the holiday season. */
export const ROOM_TTL_SECONDS = 60 * 60 * 24 * 90;

const keyFor = (roomId: string) => `secret-santa:room:${roomId}`;

export class KeyValueRoomRepository implements RoomRepository {
  constructor(private readonly store: KeyValueStore) {}

  async findById(id: string): Promise<Room | null> {
    const stored = await this.store.get(keyFor(id));
    return stored === null ? null : (JSON.parse(stored) as Room);
  }

  async save(room: Room): Promise<void> {
    await this.store.set(keyFor(room.id), JSON.stringify(room), ROOM_TTL_SECONDS);
  }
}
