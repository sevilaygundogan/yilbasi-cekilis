import { describe, expect, it } from "vitest";
import { createRoom } from "@/domain/room";
import { KeyValueRoomRepository, ROOM_TTL_SECONDS } from "./keyValueRoomRepository";
import { InMemoryKeyValueStore } from "./inMemoryKeyValueStore";
import { scryptPinHasher } from "./scryptPinHasher";
import { cryptoIdentityGenerator } from "./cryptoIdentityGenerator";
import { cryptoRandomIndex } from "./cryptoRandomIndex";

const sampleRoom = () => {
  let n = 0;
  return createRoom({
    id: "abc",
    title: "Aile",
    participantNames: ["Anne", "Baba", "Kardeş"],
    organizerKey: "key",
    createdAt: "2026-12-01T10:00:00.000Z",
    newParticipantId: () => `p${++n}`,
    randomIndex: () => 0,
  });
};

describe("KeyValueRoomRepository", () => {
  it("round-trips a room", async () => {
    const repository = new KeyValueRoomRepository(new InMemoryKeyValueStore());
    const room = sampleRoom();

    await repository.save(room);

    expect(await repository.findById("abc")).toEqual(room);
  });

  it("returns null for a room that does not exist", async () => {
    const repository = new KeyValueRoomRepository(new InMemoryKeyValueStore());
    expect(await repository.findById("missing")).toBeNull();
  });

  it("stores rooms under a namespaced key with an expiry", async () => {
    const store = new InMemoryKeyValueStore();
    await new KeyValueRoomRepository(store).save(sampleRoom());

    expect(store.expiryOf("secret-santa:room:abc")).toBe(ROOM_TTL_SECONDS);
  });
});

describe("scryptPinHasher", () => {
  it("verifies the original pin and rejects others", async () => {
    const hash = await scryptPinHasher.hash("1234");

    expect(hash).not.toContain("1234");
    expect(await scryptPinHasher.verify("1234", hash)).toBe(true);
    expect(await scryptPinHasher.verify("4321", hash)).toBe(false);
  });

  it("salts each hash", async () => {
    expect(await scryptPinHasher.hash("1234")).not.toBe(await scryptPinHasher.hash("1234"));
  });

  it("rejects a malformed stored hash", async () => {
    expect(await scryptPinHasher.verify("1234", "garbage")).toBe(false);
  });
});

describe("cryptoIdentityGenerator", () => {
  it("creates url-safe, unique identifiers with an unguessable organizer key", () => {
    const ids = Array.from({ length: 50 }, () => cryptoIdentityGenerator.roomId());

    expect(new Set(ids).size).toBe(50);
    expect(ids.every((id) => /^[A-Za-z0-9_-]{10,}$/.test(id))).toBe(true);
    expect(cryptoIdentityGenerator.organizerKey().length).toBeGreaterThanOrEqual(24);
    expect(cryptoIdentityGenerator.participantId()).toMatch(/^[A-Za-z0-9_-]+$/);
  });
});

describe("cryptoRandomIndex", () => {
  it("stays within the requested range", () => {
    for (let i = 0; i < 200; i++) {
      const index = cryptoRandomIndex(3);
      expect(index).toBeGreaterThanOrEqual(0);
      expect(index).toBeLessThan(3);
    }
  });
});
