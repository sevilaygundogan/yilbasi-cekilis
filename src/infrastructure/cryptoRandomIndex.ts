import { randomInt } from "node:crypto";
import type { RandomIndex } from "@/domain/drawGiftAssignments";

export const cryptoRandomIndex: RandomIndex = (exclusiveMax) => randomInt(exclusiveMax);
