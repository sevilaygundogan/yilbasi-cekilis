import { createRoomUseCase } from "@/application/createRoom";
import { getRoomOverviewUseCase } from "@/application/getRoomOverview";
import { revealAssignmentUseCase } from "@/application/revealAssignment";
import { resetClaimUseCase } from "@/application/resetClaim";
import { roomController, type RoomController } from "@/adapters/http/roomController";
import { cryptoIdentityGenerator } from "./cryptoIdentityGenerator";
import { cryptoRandomIndex } from "./cryptoRandomIndex";
import { KeyValueRoomRepository } from "./keyValueRoomRepository";
import { scryptPinHasher } from "./scryptPinHasher";
import { selectKeyValueStore } from "./selectKeyValueStore";

/** Composition root: the only place that knows which concrete details are plugged in. */
function buildRoomController(): RoomController {
  const rooms = new KeyValueRoomRepository(selectKeyValueStore(process.env));
  return roomController({
    createRoom: createRoomUseCase({
      rooms,
      identities: cryptoIdentityGenerator,
      clock: { now: () => new Date() },
      randomIndex: cryptoRandomIndex,
    }),
    getRoomOverview: getRoomOverviewUseCase({ rooms }),
    revealAssignment: revealAssignmentUseCase({ rooms, pinHasher: scryptPinHasher }),
    resetClaim: resetClaimUseCase({ rooms }),
  });
}

// Kept on globalThis so the in-memory dev store survives Next.js hot reloads.
const holder = globalThis as typeof globalThis & { __roomController?: RoomController };

export function roomControllerInstance(): RoomController {
  holder.__roomController ??= buildRoomController();
  return holder.__roomController;
}
