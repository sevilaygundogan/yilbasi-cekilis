import { roomControllerInstance } from "@/infrastructure/container";
import { readJson, toNextResponse } from "../toNextResponse";

export async function POST(request: Request) {
  return toNextResponse(await roomControllerInstance().createRoom(await readJson(request)));
}
