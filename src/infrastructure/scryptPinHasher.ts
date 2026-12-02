import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import type { PinHasher } from "@/application/ports";

const derive = promisify(scrypt) as (pin: string, salt: string, length: number) => Promise<Buffer>;
const KEY_LENGTH = 32;

export const scryptPinHasher: PinHasher = {
  async hash(pin) {
    const salt = randomBytes(16).toString("hex");
    const derived = await derive(pin, salt, KEY_LENGTH);
    return `scrypt$${salt}$${derived.toString("hex")}`;
  },

  async verify(pin, stored) {
    const [scheme, salt, expectedHex] = stored.split("$");
    if (scheme !== "scrypt" || !salt || !expectedHex) return false;
    const expected = Buffer.from(expectedHex, "hex");
    const actual = await derive(pin, salt, expected.length);
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  },
};
