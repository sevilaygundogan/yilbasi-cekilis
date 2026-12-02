import type { Room } from "@/domain/room";
import { ApplicationError } from "./errors";
import type { RoomRepository } from "./ports";

export async function loadRoom(rooms: RoomRepository, roomId: string): Promise<Room> {
  const room = await rooms.findById(roomId);
  if (!room) {
    throw new ApplicationError("ROOM_NOT_FOUND", "Böyle bir çekiliş odası bulunamadı.");
  }
  return room;
}
