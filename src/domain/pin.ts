import { DomainError } from "./errors";

const PIN_PATTERN = /^\d{4,6}$/;

export function assertValidPin(pin: string): void {
  if (!PIN_PATTERN.test(pin)) {
    throw new DomainError("INVALID_PIN_FORMAT", "PIN 4-6 haneli bir sayı olmalı.");
  }
}
