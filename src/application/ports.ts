import type { Room } from "@/domain/room";

export interface RoomRepository {
  findById(id: string): Promise<Room | null>;
  save(room: Room): Promise<void>;
}

export interface PinHasher {
  hash(pin: string): Promise<string>;
  verify(pin: string, hash: string): Promise<boolean>;
}

export interface IdentityGenerator {
  roomId(): string;
  participantId(): string;
  organizerKey(): string;
}

export interface Clock {
  now(): Date;
}
