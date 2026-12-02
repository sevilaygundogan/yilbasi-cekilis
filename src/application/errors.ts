export type ApplicationErrorCode = "ROOM_NOT_FOUND" | "WRONG_PIN" | "NOT_ORGANIZER";

export class ApplicationError extends Error {
  constructor(
    readonly code: ApplicationErrorCode,
    message: string,
    readonly remainingAttempts?: number,
  ) {
    super(message);
    this.name = "ApplicationError";
  }
}
