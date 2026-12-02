import { describe, expect, it } from "vitest";
import {
  MAX_FAILED_PIN_ATTEMPTS,
  claimParticipant,
  createRoom,
  isClaimed,
  isLocked,
  isOrganizer,
  recordFailedPinAttempt,
  receiverOf,
  remainingPinAttempts,
  resetClaim,
  type CreateRoomInput,
  type Room,
} from "./room";
import { DomainError } from "./errors";

const sequentialIds = () => {
  let n = 0;
  return () => `p${++n}`;
};
const firstIndex = () => 0;

const input = (overrides: Partial<CreateRoomInput> = {}): CreateRoomInput => ({
  id: "room-1",
  title: "Ofis Yılbaşı",
  participantNames: ["Ayşe", "Mehmet", "Zeynep"],
  organizerKey: "secret-key",
  createdAt: "2026-12-01T10:00:00.000Z",
  newParticipantId: sequentialIds(),
  randomIndex: firstIndex,
  ...overrides,
});

const expectDomainError = (action: () => unknown, code: string) => {
  try {
    action();
  } catch (error) {
    expect(error).toBeInstanceOf(DomainError);
    expect((error as DomainError).code).toBe(code);
    return;
  }
  throw new Error(`Expected DomainError ${code}`);
};

describe("createRoom", () => {
  it("creates a room with trimmed participant names and a completed draw", () => {
    const room = createRoom(input({ participantNames: ["  Ayşe ", "Mehmet", " Zeynep"] }));

    expect(room.title).toBe("Ofis Yılbaşı");
    expect(room.participants.map((p) => p.name)).toEqual(["Ayşe", "Mehmet", "Zeynep"]);
    expect(room.participants.every((p) => !isClaimed(room, p.id))).toBe(true);
    for (const participant of room.participants) {
      expect(receiverOf(room, participant.id).id).not.toBe(participant.id);
    }
  });

  it("ignores blank lines in the participant list", () => {
    const room = createRoom(input({ participantNames: ["Ayşe", "", "  ", "Mehmet", "Zeynep"] }));
    expect(room.participants).toHaveLength(3);
  });

  it("rejects duplicate names regardless of case", () => {
    expectDomainError(
      () => createRoom(input({ participantNames: ["Ayşe", "AYŞE", "Mehmet"] })),
      "DUPLICATE_PARTICIPANT_NAME",
    );
  });

  it("rejects fewer than three participants", () => {
    expectDomainError(
      () => createRoom(input({ participantNames: ["Ayşe", "Mehmet"] })),
      "NOT_ENOUGH_PARTICIPANTS",
    );
  });

  it("rejects names longer than 40 characters", () => {
    expectDomainError(
      () => createRoom(input({ participantNames: ["Ayşe", "Mehmet", "x".repeat(41)] })),
      "PARTICIPANT_NAME_TOO_LONG",
    );
  });

  it("rejects more than 100 participants", () => {
    const names = Array.from({ length: 101 }, (_, i) => `Kişi ${i}`);
    expectDomainError(() => createRoom(input({ participantNames: names })), "TOO_MANY_PARTICIPANTS");
  });

  it("requires a title between 1 and 60 characters", () => {
    expectDomainError(() => createRoom(input({ title: "   " })), "ROOM_TITLE_INVALID");
    expectDomainError(() => createRoom(input({ title: "x".repeat(61) })), "ROOM_TITLE_INVALID");
  });
});

describe("claiming a participant", () => {
  const room = createRoom(input());

  it("marks the participant as claimed with the given pin hash", () => {
    const claimed = claimParticipant(room, "p1", "hash-1");

    expect(isClaimed(claimed, "p1")).toBe(true);
    expect(isClaimed(claimed, "p2")).toBe(false);
    expect(isClaimed(room, "p1")).toBe(false);
  });

  it("cannot claim someone who is already claimed", () => {
    const claimed = claimParticipant(room, "p1", "hash-1");
    expectDomainError(() => claimParticipant(claimed, "p1", "hash-2"), "PARTICIPANT_ALREADY_CLAIMED");
  });

  it("cannot claim an unknown participant", () => {
    expectDomainError(() => claimParticipant(room, "nobody", "hash"), "PARTICIPANT_NOT_FOUND");
  });
});

describe("failed pin attempts", () => {
  const claimedRoom = claimParticipant(createRoom(input()), "p1", "hash-1");

  const failTimes = (room: Room, times: number) =>
    Array.from({ length: times }).reduce<Room>((r) => recordFailedPinAttempt(r, "p1"), room);

  it("counts down remaining attempts", () => {
    expect(remainingPinAttempts(failTimes(claimedRoom, 2), "p1")).toBe(MAX_FAILED_PIN_ATTEMPTS - 2);
  });

  it("locks the participant after too many wrong pins", () => {
    expect(isLocked(failTimes(claimedRoom, MAX_FAILED_PIN_ATTEMPTS - 1), "p1")).toBe(false);
    expect(isLocked(failTimes(claimedRoom, MAX_FAILED_PIN_ATTEMPTS), "p1")).toBe(true);
  });

  it("is reset by the organizer, which also releases the claim", () => {
    const released = resetClaim(failTimes(claimedRoom, MAX_FAILED_PIN_ATTEMPTS), "p1");

    expect(isLocked(released, "p1")).toBe(false);
    expect(isClaimed(released, "p1")).toBe(false);
    expect(remainingPinAttempts(released, "p1")).toBe(MAX_FAILED_PIN_ATTEMPTS);
  });
});

describe("isOrganizer", () => {
  const room = createRoom(input());

  it("recognises the organizer key", () => {
    expect(isOrganizer(room, "secret-key")).toBe(true);
    expect(isOrganizer(room, "wrong")).toBe(false);
    expect(isOrganizer(room, undefined)).toBe(false);
  });
});
