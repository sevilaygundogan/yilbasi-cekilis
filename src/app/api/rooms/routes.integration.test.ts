import { describe, expect, it } from "vitest";
import { POST as createRoom } from "./route";
import { GET as getRoom } from "./[roomId]/route";
import { POST as reveal } from "./[roomId]/reveal/route";
import { POST as resetClaim } from "./[roomId]/participants/[participantId]/reset/route";

const json = (body: unknown, headers: Record<string, string> = {}) => ({
  method: "POST",
  headers: { "content-type": "application/json", ...headers },
  body: JSON.stringify(body),
});
const params = <T>(value: T) => ({ params: Promise.resolve(value) });

describe("room API (wired through the composition root)", () => {
  it("runs a whole gift exchange: create, view, draw, organizer reset", async () => {
    const names = ["Ayşe", "Mehmet", "Zeynep", "Can"];
    const created = await createRoom(
      new Request("http://test/api/rooms", json({ title: "Ofis", participantNames: names })),
    );
    expect(created.status).toBe(201);
    const { roomId, organizerKey } = await created.json();

    const overviewResponse = await getRoom(new Request(`http://test/api/rooms/${roomId}`), params({ roomId }));
    const overview = await overviewResponse.json();
    expect(overview.participants.map((p: { name: string }) => p.name)).toEqual(names);
    expect(overview.isOrganizer).toBe(false);

    const receivers = new Set<string>();
    for (const participant of overview.participants) {
      const response = await reveal(
        new Request(`http://test/api/rooms/${roomId}/reveal`, json({ participantId: participant.id, pin: "1234" })),
        params({ roomId }),
      );
      const { giverName, receiverName } = await response.json();
      expect(giverName).toBe(participant.name);
      expect(receiverName).not.toBe(participant.name);
      receivers.add(receiverName);
    }
    expect(receivers.size).toBe(names.length);

    const firstId = overview.participants[0].id;
    const wrongPin = await reveal(
      new Request(`http://test/api/rooms/${roomId}/reveal`, json({ participantId: firstId, pin: "0000" })),
      params({ roomId }),
    );
    expect(wrongPin.status).toBe(401);

    const organizerView = await getRoom(
      new Request(`http://test/api/rooms/${roomId}`, { headers: { "x-organizer-key": organizerKey } }),
      params({ roomId }),
    );
    expect((await organizerView.json()).isOrganizer).toBe(true);

    const reset = await resetClaim(
      new Request("http://test/reset", json({ organizerKey })),
      params({ roomId, participantId: firstId }),
    );
    expect(reset.status).toBe(204);
  });

  it("answers 400 for a body that is not JSON", async () => {
    const response = await createRoom(
      new Request("http://test/api/rooms", { method: "POST", body: "not json" }),
    );
    expect(response.status).toBe(400);
  });
});
