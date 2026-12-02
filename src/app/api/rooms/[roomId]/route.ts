import { roomControllerInstance } from "@/infrastructure/container";
import { toNextResponse } from "../../toNextResponse";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ roomId: string }> }) {
  const { roomId } = await params;
  const organizerKey = request.headers.get("x-organizer-key") ?? undefined;
  return toNextResponse(await roomControllerInstance().getRoom({ roomId, organizerKey }));
}
