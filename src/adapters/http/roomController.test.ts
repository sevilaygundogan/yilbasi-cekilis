import { beforeEach, describe, expect, it, vi } from "vitest";
import { createRoomUseCase } from "@/application/createRoom";
import { getRoomOverviewUseCase } from "@/application/getRoomOverview";
import { revealAssignmentUseCase } from "@/application/revealAssignment";
import { resetClaimUseCase } from "@/application/resetClaim";
import {
  FakeRoomRepository,
  fakePinHasher,
  firstIndex,
  fixedClock,
  sequentialIdentities,
} from "@/application/testDoubles";
import { roomController, type RoomController } from "./roomController";

describe("roomController", () => {
  let controller: RoomController;

  beforeEach(() => {
    const rooms = new FakeRoomRepository();
    controller = roomController({
      createRoom: createRoomUseCase({
        rooms,
        identities: sequentialIdentities(),
        clock: fixedClock(),
        randomIndex: firstIndex,
      }),
      getRoomOverview: getRoomOverviewUseCase({ rooms }),
      revealAssignment: revealAssignmentUseCase({ rooms, pinHasher: fakePinHasher }),
      resetClaim: resetClaimUseCase({ rooms }),
    });
  });

  const createValidRoom = () =>
    controller.createRoom({ title: "Ofis", participantNames: ["Ayşe", "Mehmet", "Zeynep"] });

  it("creates a room with 201", async () => {
    const response = await createValidRoom();
    expect(response).toEqual({
      status: 201,
      body: { roomId: "room-1", organizerKey: "organizer-key" },
    });
  });

  it("answers 400 with a readable message for an invalid body", async () => {
    const response = await controller.createRoom({ title: "Ofis", participantNames: "Ayşe" });
    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ error: { code: "INVALID_REQUEST" } });
  });

  it("answers 400 when business rules reject the room", async () => {
    const response = await controller.createRoom({ title: "Ofis", participantNames: ["Ayşe"] });
    expect(response).toMatchObject({
      status: 400,
      body: { error: { code: "NOT_ENOUGH_PARTICIPANTS", message: expect.any(String) } },
    });
  });

  it("returns the overview with 200 and 404 for unknown rooms", async () => {
    await createValidRoom();
    expect((await controller.getRoom({ roomId: "room-1" })).status).toBe(200);
    expect((await controller.getRoom({ roomId: "missing" })).status).toBe(404);
  });

  it("reveals an assignment with 200", async () => {
    await createValidRoom();
    const response = await controller.revealAssignment("room-1", { participantId: "p1", pin: "1234" });
    expect(response).toMatchObject({ status: 200, body: { giverName: "Ayşe" } });
  });

  it("answers 401 with remaining attempts for a wrong pin", async () => {
    await createValidRoom();
    await controller.revealAssignment("room-1", { participantId: "p1", pin: "1234" });

    const response = await controller.revealAssignment("room-1", { participantId: "p1", pin: "0000" });

    expect(response).toMatchObject({
      status: 401,
      body: { error: { code: "WRONG_PIN", remainingAttempts: 4 } },
    });
  });

  it("answers 400 when the pin is missing", async () => {
    await createValidRoom();
    const response = await controller.revealAssignment("room-1", { participantId: "p1" });
    expect(response.status).toBe(400);
  });

  it("resets a claim with 204 for the organizer and 403 for anyone else", async () => {
    await createValidRoom();
    expect(
      (await controller.resetClaim("room-1", "p1", { organizerKey: "intruder" })).status,
    ).toBe(403);
    expect(
      (await controller.resetClaim("room-1", "p1", { organizerKey: "organizer-key" })).status,
    ).toBe(204);
  });

  it("hides unexpected failures behind a generic 500", async () => {
    const failing = roomController({
      createRoom: async () => {
        throw new Error("redis down: secret connection string");
      },
      getRoomOverview: vi.fn(),
      revealAssignment: vi.fn(),
      resetClaim: vi.fn(),
    });
    vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await failing.createRoom({ title: "Ofis", participantNames: ["a", "b", "c"] });

    expect(response.status).toBe(500);
    expect(JSON.stringify(response.body)).not.toContain("secret");
  });
});
