import { roomControllerInstance } from "@/infrastructure/container";
import { readJson, toNextResponse } from "../../../../../toNextResponse";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ roomId: string; participantId: string }> },
) {
  const { roomId, participantId } = await params;
  return toNextResponse(
    await roomControllerInstance().resetClaim(roomId, participantId, await readJson(request)),
  );
}
