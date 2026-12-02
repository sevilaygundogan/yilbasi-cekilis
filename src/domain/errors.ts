export type DomainErrorCode =
  | "NOT_ENOUGH_PARTICIPANTS"
  | "DUPLICATE_PARTICIPANT_NAME"
  | "PARTICIPANT_NAME_TOO_LONG"
  | "TOO_MANY_PARTICIPANTS"
  | "ROOM_TITLE_INVALID"
  | "PARTICIPANT_NOT_FOUND"
  | "PARTICIPANT_ALREADY_CLAIMED"
  | "PARTICIPANT_LOCKED"
  | "INVALID_PIN_FORMAT";

export class DomainError extends Error {
  constructor(
    readonly code: DomainErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "DomainError";
  }
}
