import { InvalidRequestError } from "./errorResponse";

type Body = Record<string, unknown>;

export function asObject(body: unknown): Body {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new InvalidRequestError("İstek gövdesi geçersiz.");
  }
  return body as Body;
}

export function requiredString(body: Body, field: string): string {
  const value = body[field];
  if (typeof value !== "string") {
    throw new InvalidRequestError(`"${field}" alanı gerekli.`);
  }
  return value;
}

export function requiredStringList(body: Body, field: string): string[] {
  const value = body[field];
  if (!Array.isArray(value) || !value.every((item) => typeof item === "string")) {
    throw new InvalidRequestError(`"${field}" bir isim listesi olmalı.`);
  }
  return value;
}
