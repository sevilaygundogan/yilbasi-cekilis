/** Per-device conveniences only. Everything still works if storage is unavailable. */

export interface SavedIdentity {
  participantId: string;
  pin: string;
}

export interface OrganizedRoom {
  roomId: string;
  title: string;
  organizerUrl: string;
}

const identityKey = (roomId: string) => `cekilis:kimlik:${roomId}`;
const ORGANIZED_KEY = "cekilis:odalarim";

function read<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable — nothing to remember */
  }
}

export const deviceMemory = {
  identity: (roomId: string) => read<SavedIdentity>(identityKey(roomId)),
  rememberIdentity: (roomId: string, identity: SavedIdentity) => write(identityKey(roomId), identity),
  forgetIdentity: (roomId: string) => write(identityKey(roomId), null),

  organizedRooms: () => read<OrganizedRoom[]>(ORGANIZED_KEY) ?? [],
  rememberOrganizedRoom(room: OrganizedRoom) {
    const others = deviceMemory.organizedRooms().filter((r) => r.roomId !== room.roomId);
    write(ORGANIZED_KEY, [room, ...others].slice(0, 10));
  },
};
