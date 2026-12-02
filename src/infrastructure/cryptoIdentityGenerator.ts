import { randomBytes } from "node:crypto";
import type { IdentityGenerator } from "@/application/ports";

const urlSafeToken = (bytes: number) => randomBytes(bytes).toString("base64url");

export const cryptoIdentityGenerator: IdentityGenerator = {
  roomId: () => urlSafeToken(8),
  participantId: () => urlSafeToken(6),
  organizerKey: () => urlSafeToken(18),
};
