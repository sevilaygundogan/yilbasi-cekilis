import { drawGiftAssignments, type RandomIndex } from "./drawGiftAssignments";
import { DomainError } from "./errors";

export const MAX_PARTICIPANTS = 100;
export const MAX_NAME_LENGTH = 40;
export const MAX_TITLE_LENGTH = 60;
export const MAX_FAILED_PIN_ATTEMPTS = 5;

export interface Participant {
  readonly id: string;
  readonly name: string;
  /** Set when the person behind this name claims it with a PIN. */
  readonly pinHash: string | null;
  readonly failedPinAttempts: number;
}

export interface Room {
  readonly id: string;
  readonly title: string;
  readonly organizerKey: string;
  readonly createdAt: string;
  readonly participants: readonly Participant[];
  /** giver participant id → receiver participant id */
  readonly assignments: Readonly<Record<string, string>>;
}

export interface CreateRoomInput {
  id: string;
  title: string;
  participantNames: readonly string[];
  organizerKey: string;
  createdAt: string;
  newParticipantId: () => string;
  randomIndex: RandomIndex;
}

export function createRoom(input: CreateRoomInput): Room {
  const title = validTitle(input.title);
  const names = validParticipantNames(input.participantNames);
  const participants: Participant[] = names.map((name) => ({
    id: input.newParticipantId(),
    name,
    pinHash: null,
    failedPinAttempts: 0,
  }));
  const assignments = drawGiftAssignments(
    participants.map((p) => p.id),
    input.randomIndex,
  );

  return {
    id: input.id,
    title,
    organizerKey: input.organizerKey,
    createdAt: input.createdAt,
    participants,
    assignments: Object.fromEntries(assignments),
  };
}

export function findParticipant(room: Room, participantId: string): Participant {
  const participant = room.participants.find((p) => p.id === participantId);
  if (!participant) {
    throw new DomainError("PARTICIPANT_NOT_FOUND", "Bu isim odada bulunamadı.");
  }
  return participant;
}

export function isClaimed(room: Room, participantId: string): boolean {
  return findParticipant(room, participantId).pinHash !== null;
}

export function isLocked(room: Room, participantId: string): boolean {
  return remainingPinAttempts(room, participantId) <= 0;
}

export function remainingPinAttempts(room: Room, participantId: string): number {
  return MAX_FAILED_PIN_ATTEMPTS - findParticipant(room, participantId).failedPinAttempts;
}

export function receiverOf(room: Room, giverId: string): Participant {
  findParticipant(room, giverId);
  return findParticipant(room, room.assignments[giverId]);
}

export function isOrganizer(room: Room, key: string | undefined): boolean {
  return key !== undefined && key === room.organizerKey;
}

export function claimParticipant(room: Room, participantId: string, pinHash: string): Room {
  if (isClaimed(room, participantId)) {
    throw new DomainError(
      "PARTICIPANT_ALREADY_CLAIMED",
      "Bu isim zaten sahiplenilmiş. Sen değilsen organizatöre haber ver.",
    );
  }
  return updateParticipant(room, participantId, (p) => ({ ...p, pinHash }));
}

export function recordFailedPinAttempt(room: Room, participantId: string): Room {
  return updateParticipant(room, participantId, (p) => ({
    ...p,
    failedPinAttempts: p.failedPinAttempts + 1,
  }));
}

export function resetClaim(room: Room, participantId: string): Room {
  return updateParticipant(room, participantId, (p) => ({
    ...p,
    pinHash: null,
    failedPinAttempts: 0,
  }));
}

function updateParticipant(
  room: Room,
  participantId: string,
  change: (participant: Participant) => Participant,
): Room {
  findParticipant(room, participantId);
  return {
    ...room,
    participants: room.participants.map((p) => (p.id === participantId ? change(p) : p)),
  };
}

function validTitle(rawTitle: string): string {
  const title = rawTitle.trim();
  if (title.length === 0 || title.length > MAX_TITLE_LENGTH) {
    throw new DomainError(
      "ROOM_TITLE_INVALID",
      `Oda adı 1-${MAX_TITLE_LENGTH} karakter arasında olmalı.`,
    );
  }
  return title;
}

function validParticipantNames(rawNames: readonly string[]): string[] {
  const names = rawNames.map((n) => n.trim()).filter((n) => n.length > 0);

  if (names.length > MAX_PARTICIPANTS) {
    throw new DomainError("TOO_MANY_PARTICIPANTS", `En fazla ${MAX_PARTICIPANTS} kişi eklenebilir.`);
  }
  const tooLong = names.find((n) => n.length > MAX_NAME_LENGTH);
  if (tooLong) {
    throw new DomainError(
      "PARTICIPANT_NAME_TOO_LONG",
      `İsimler en fazla ${MAX_NAME_LENGTH} karakter olabilir.`,
    );
  }
  const seen = new Set<string>();
  for (const name of names) {
    const normalized = name.toLocaleLowerCase("tr-TR");
    if (seen.has(normalized)) {
      throw new DomainError("DUPLICATE_PARTICIPANT_NAME", `"${name}" listede birden fazla kez var.`);
    }
    seen.add(normalized);
  }
  return names;
}
