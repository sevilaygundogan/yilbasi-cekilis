import { ApplicationError, type ApplicationErrorCode } from "@/application/errors";
import { DomainError, type DomainErrorCode } from "@/domain/errors";

export interface HttpResponse {
  status: number;
  body?: unknown;
}

export class InvalidRequestError extends Error {}

const STATUS_BY_CODE: Record<DomainErrorCode | ApplicationErrorCode, number> = {
  NOT_ENOUGH_PARTICIPANTS: 400,
  DUPLICATE_PARTICIPANT_NAME: 400,
  PARTICIPANT_NAME_TOO_LONG: 400,
  TOO_MANY_PARTICIPANTS: 400,
  ROOM_TITLE_INVALID: 400,
  INVALID_PIN_FORMAT: 400,
  ROOM_NOT_FOUND: 404,
  PARTICIPANT_NOT_FOUND: 404,
  PARTICIPANT_ALREADY_CLAIMED: 409,
  WRONG_PIN: 401,
  NOT_ORGANIZER: 403,
  PARTICIPANT_LOCKED: 423,
};

export function errorResponse(error: unknown): HttpResponse {
  if (error instanceof InvalidRequestError) {
    return { status: 400, body: { error: { code: "INVALID_REQUEST", message: error.message } } };
  }
  if (error instanceof DomainError || error instanceof ApplicationError) {
    const remainingAttempts =
      error instanceof ApplicationError ? error.remainingAttempts : undefined;
    return {
      status: STATUS_BY_CODE[error.code],
      body: { error: { code: error.code, message: error.message, remainingAttempts } },
    };
  }
  console.error(error);
  return {
    status: 500,
    body: { error: { code: "UNEXPECTED", message: "Bir şeyler ters gitti, tekrar dener misin?" } },
  };
}
