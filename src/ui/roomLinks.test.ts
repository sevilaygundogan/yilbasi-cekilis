import { describe, expect, it } from "vitest";
import { organizerKeyFromHash, roomLinks } from "./roomLinks";

describe("roomLinks", () => {
  it("builds a shareable participant link and a private organizer link", () => {
    expect(roomLinks("https://cekilis.app", "abc123", "k3y")).toEqual({
      participantUrl: "https://cekilis.app/oda/abc123",
      organizerUrl: "https://cekilis.app/oda/abc123/yonet#anahtar=k3y",
    });
  });

  it("keeps the organizer key in the fragment so it never reaches server logs", () => {
    expect(roomLinks("https://x.dev", "r", "k").organizerUrl).toContain("#");
  });
});

describe("organizerKeyFromHash", () => {
  it("reads the key from the url fragment", () => {
    expect(organizerKeyFromHash("#anahtar=k3y")).toBe("k3y");
  });

  it("returns undefined when there is no key", () => {
    expect(organizerKeyFromHash("")).toBeUndefined();
  });
});
