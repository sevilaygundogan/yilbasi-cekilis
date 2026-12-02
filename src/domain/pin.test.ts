import { describe, expect, it } from "vitest";
import { assertValidPin } from "./pin";
import { DomainError } from "./errors";

describe("assertValidPin", () => {
  it.each(["1234", "00000", "987654"])("accepts %s", (pin) => {
    expect(() => assertValidPin(pin)).not.toThrow();
  });

  it.each(["123", "1234567", "12a4", " 1234", ""])("rejects %j", (pin) => {
    expect(() => assertValidPin(pin)).toThrow(DomainError);
  });
});
