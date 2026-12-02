import { beforeEach, describe, expect, it } from "vitest";
import { MAX_FAILED_PIN_ATTEMPTS } from "@/domain/room";
import { createRoomUseCase } from "./createRoom";
import { getRoomOverviewUseCase } from "./getRoomOverview";
import { revealAssignmentUseCase } from "./revealAssignment";
import { resetClaimUseCase } from "./resetClaim";
import { ApplicationError } from "./errors";
import {
  FakeRoomRepository,
  fakePinHasher,
  firstIndex,
  fixedClock,
  sequentialIdentities,
} from "./testDoubles";

const expectErrorCode = async (promise: Promise<unknown>, code: string) => {
  await expect(promise).rejects.toMatchObject({ code });
};

describe("secret santa use cases", () => {
  let rooms: FakeRoomRepository;
  let createRoom: ReturnType<typeof createRoomUseCase>;
  let getRoomOverview: ReturnType<typeof getRoomOverviewUseCase>;
  let revealAssignment: ReturnType<typeof revealAssignmentUseCase>;
  let resetClaim: ReturnType<typeof resetClaimUseCase>;

  beforeEach(() => {
    rooms = new FakeRoomRepository();
    createRoom = createRoomUseCase({
      rooms,
      identities: sequentialIdentities(),
      clock: fixedClock(),
      randomIndex: firstIndex,
    });
    getRoomOverview = getRoomOverviewUseCase({ rooms });
    revealAssignment = revealAssignmentUseCase({ rooms, pinHasher: fakePinHasher });
    resetClaim = resetClaimUseCase({ rooms });
  });

  const createOfficeRoom = () =>
    createRoom({ title: "Ofis", participantNames: ["Ayşe", "Mehmet", "Zeynep", "Can"] });

  describe("createRoom", () => {
    it("persists the room and returns its id with the organizer key", async () => {
      const result = await createOfficeRoom();

      expect(result).toEqual({ roomId: "room-1", organizerKey: "organizer-key" });
      expect(rooms.rooms.get("room-1")?.participants).toHaveLength(4);
    });
  });

  describe("getRoomOverview", () => {
    it("shows title and names but never the pairings", async () => {
      await createOfficeRoom();

      const overview = await getRoomOverview({ roomId: "room-1" });

      expect(overview).toEqual({
        id: "room-1",
        title: "Ofis",
        createdAt: "2026-12-01T10:00:00.000Z",
        isOrganizer: false,
        participants: [
          { id: "p1", name: "Ayşe", claimed: false, locked: false },
          { id: "p2", name: "Mehmet", claimed: false, locked: false },
          { id: "p3", name: "Zeynep", claimed: false, locked: false },
          { id: "p4", name: "Can", claimed: false, locked: false },
        ],
      });
      expect(JSON.stringify(overview)).not.toMatch(/assign|organizer-key|hashed/);
    });

    it("tells the organizer they are the organizer", async () => {
      await createOfficeRoom();
      const overview = await getRoomOverview({ roomId: "room-1", organizerKey: "organizer-key" });
      expect(overview.isOrganizer).toBe(true);
    });

    it("fails for an unknown room", async () => {
      await expectErrorCode(getRoomOverview({ roomId: "nope" }), "ROOM_NOT_FOUND");
    });
  });

  describe("revealAssignment", () => {
    it("claims the name on first visit and reveals only that person's receiver", async () => {
      await createOfficeRoom();

      const result = await revealAssignment({ roomId: "room-1", participantId: "p1", pin: "1234" });

      expect(result.giverName).toBe("Ayşe");
      expect(["Mehmet", "Zeynep", "Can"]).toContain(result.receiverName);
      const overview = await getRoomOverview({ roomId: "room-1" });
      expect(overview.participants[0].claimed).toBe(true);
    });

    it("reveals the same receiver again with the same pin", async () => {
      await createOfficeRoom();
      const first = await revealAssignment({ roomId: "room-1", participantId: "p1", pin: "1234" });
      const second = await revealAssignment({ roomId: "room-1", participantId: "p1", pin: "1234" });
      expect(second).toEqual(first);
    });

    it("refuses a wrong pin and reports remaining attempts", async () => {
      await createOfficeRoom();
      await revealAssignment({ roomId: "room-1", participantId: "p1", pin: "1234" });

      const attempt = revealAssignment({ roomId: "room-1", participantId: "p1", pin: "9999" });

      await expect(attempt).rejects.toBeInstanceOf(ApplicationError);
      await expect(attempt).rejects.toMatchObject({
        code: "WRONG_PIN",
        remainingAttempts: MAX_FAILED_PIN_ATTEMPTS - 1,
      });
    });

    it("locks the name after too many wrong pins, even for the right pin", async () => {
      await createOfficeRoom();
      await revealAssignment({ roomId: "room-1", participantId: "p1", pin: "1234" });
      for (let i = 0; i < MAX_FAILED_PIN_ATTEMPTS - 1; i++) {
        await expectErrorCode(
          revealAssignment({ roomId: "room-1", participantId: "p1", pin: "9999" }),
          "WRONG_PIN",
        );
      }
      await expectErrorCode(
        revealAssignment({ roomId: "room-1", participantId: "p1", pin: "9999" }),
        "PARTICIPANT_LOCKED",
      );
      await expectErrorCode(
        revealAssignment({ roomId: "room-1", participantId: "p1", pin: "1234" }),
        "PARTICIPANT_LOCKED",
      );
    });

    it("rejects a malformed pin without claiming the name", async () => {
      await createOfficeRoom();
      await expectErrorCode(
        revealAssignment({ roomId: "room-1", participantId: "p1", pin: "12" }),
        "INVALID_PIN_FORMAT",
      );
      const overview = await getRoomOverview({ roomId: "room-1" });
      expect(overview.participants[0].claimed).toBe(false);
    });

    it("fails for an unknown participant", async () => {
      await createOfficeRoom();
      await expectErrorCode(
        revealAssignment({ roomId: "room-1", participantId: "ghost", pin: "1234" }),
        "PARTICIPANT_NOT_FOUND",
      );
    });
  });

  describe("resetClaim", () => {
    it("lets the organizer release a claimed name so it can be claimed with a new pin", async () => {
      await createOfficeRoom();
      await revealAssignment({ roomId: "room-1", participantId: "p1", pin: "1234" });

      await resetClaim({ roomId: "room-1", organizerKey: "organizer-key", participantId: "p1" });

      const reclaimed = await revealAssignment({ roomId: "room-1", participantId: "p1", pin: "5555" });
      expect(reclaimed.giverName).toBe("Ayşe");
    });

    it("is refused without the organizer key", async () => {
      await createOfficeRoom();
      await expectErrorCode(
        resetClaim({ roomId: "room-1", organizerKey: "guess", participantId: "p1" }),
        "NOT_ORGANIZER",
      );
    });
  });
});
