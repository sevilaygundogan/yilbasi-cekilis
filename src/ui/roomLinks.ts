const KEY_PARAM = "anahtar";

export function roomLinks(origin: string, roomId: string, organizerKey: string) {
  const participantUrl = `${origin}/oda/${roomId}`;
  return {
    participantUrl,
    organizerUrl: `${participantUrl}/yonet#${KEY_PARAM}=${encodeURIComponent(organizerKey)}`,
  };
}

export function organizerKeyFromHash(hash: string): string | undefined {
  return new URLSearchParams(hash.replace(/^#/, "")).get(KEY_PARAM) ?? undefined;
}
