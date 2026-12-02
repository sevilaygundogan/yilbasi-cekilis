import type { CreateRoomResponse } from "@/application/createRoom";
import type { RoomOverview } from "@/application/getRoomOverview";
import type { Assignment } from "./drawFlow";

export type { RoomOverview };

export class ApiError extends Error {
  constructor(
    message: string,
    readonly code: string,
    readonly remainingAttempts?: number,
  ) {
    super(message);
  }
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
      cache: "no-store",
    });
  } catch {
    throw new ApiError("Bağlantı kurulamadı. İnternetini kontrol eder misin?", "NETWORK");
  }
  if (response.status === 204) return undefined as T;
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const error = body?.error ?? {};
    throw new ApiError(error.message ?? "Bir şeyler ters gitti.", error.code ?? "UNEXPECTED", error.remainingAttempts);
  }
  return body as T;
}

const post = (body: unknown): RequestInit => ({ method: "POST", body: JSON.stringify(body) });

export const roomApi = {
  createRoom: (title: string, participantNames: string[]) =>
    call<CreateRoomResponse>("/api/rooms", post({ title, participantNames })),

  fetchRoom: (roomId: string, organizerKey?: string) =>
    call<RoomOverview>(`/api/rooms/${encodeURIComponent(roomId)}`, {
      headers: organizerKey ? { "x-organizer-key": organizerKey } : {},
    }),

  revealAssignment: (roomId: string, participantId: string, pin: string) =>
    call<Assignment>(`/api/rooms/${encodeURIComponent(roomId)}/reveal`, post({ participantId, pin })),

  resetClaim: (roomId: string, participantId: string, organizerKey: string) =>
    call<void>(
      `/api/rooms/${encodeURIComponent(roomId)}/participants/${encodeURIComponent(participantId)}/reset`,
      post({ organizerKey }),
    ),
};
