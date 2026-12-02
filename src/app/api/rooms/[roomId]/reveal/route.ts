import { roomControllerInstance } from "@/infrastructure/container";
import { readJson, toNextResponse } from "../../../toNextResponse";

export async function POST(request: Request, { params }: { params: Promise<{ roomId: string }> }) {
  const { roomId } = await params;
  return toNextResponse(
    await roomControllerInstance().revealAssignment(roomId, await readJson(request)),
  );
}
