import type { CreateRoomRequest, CreateRoomResponse } from "@/application/createRoom";
import type { GetRoomOverviewRequest, RoomOverview } from "@/application/getRoomOverview";
import type { RevealAssignmentRequest, RevealedAssignment } from "@/application/revealAssignment";
import type { ResetClaimRequest } from "@/application/resetClaim";
import { errorResponse, type HttpResponse } from "./errorResponse";
import { asObject, requiredString, requiredStringList } from "./requestParsing";

export interface RoomUseCases {
  createRoom(request: CreateRoomRequest): Promise<CreateRoomResponse>;
  getRoomOverview(request: GetRoomOverviewRequest): Promise<RoomOverview>;
  revealAssignment(request: RevealAssignmentRequest): Promise<RevealedAssignment>;
  resetClaim(request: ResetClaimRequest): Promise<void>;
}

export type RoomController = ReturnType<typeof roomController>;

export function roomController(useCases: RoomUseCases) {
  return {
    createRoom: (rawBody: unknown) =>
      respond(201, async () => {
        const body = asObject(rawBody);
        return useCases.createRoom({
          title: requiredString(body, "title"),
          participantNames: requiredStringList(body, "participantNames"),
        });
      }),

    getRoom: (request: GetRoomOverviewRequest) =>
      respond(200, () => useCases.getRoomOverview(request)),

    revealAssignment: (roomId: string, rawBody: unknown) =>
      respond(200, async () => {
        const body = asObject(rawBody);
        return useCases.revealAssignment({
          roomId,
          participantId: requiredString(body, "participantId"),
          pin: requiredString(body, "pin"),
        });
      }),

    resetClaim: (roomId: string, participantId: string, rawBody: unknown) =>
      respond(204, async () => {
        const body = asObject(rawBody);
        await useCases.resetClaim({
          roomId,
          participantId,
          organizerKey: requiredString(body, "organizerKey"),
        });
        return undefined;
      }),
  };
}

async function respond(successStatus: number, action: () => Promise<unknown>): Promise<HttpResponse> {
  try {
    return { status: successStatus, body: await action() };
  } catch (error) {
    return errorResponse(error);
  }
}
