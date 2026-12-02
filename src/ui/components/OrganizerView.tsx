"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { deviceMemory } from "../deviceMemory";
import { roomApi, type RoomOverview } from "../roomApi";
import { organizerKeyFromHash, roomLinks } from "../roomLinks";
import { CopyField } from "./CopyField";

export function OrganizerView({ roomId }: { roomId: string }) {
  const [organizerKey, setOrganizerKey] = useState<string | undefined>();
  const [room, setRoom] = useState<RoomOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(
    async (key: string | undefined) => {
      try {
        const overview = await roomApi.fetchRoom(roomId, key);
        setRoom(overview);
        if (overview.isOrganizer && key) {
          deviceMemory.rememberOrganizedRoom({
            roomId,
            title: overview.title,
            organizerUrl: roomLinks(window.location.origin, roomId, key).organizerUrl,
          });
        }
      } catch (e) {
        setError((e as Error).message);
      }
    },
    [roomId],
  );

  useEffect(() => {
    const key = organizerKeyFromHash(window.location.hash);
    setOrganizerKey(key);
    load(key);
  }, [load]);

  const reset = async (participantId: string, name: string) => {
    if (!organizerKey) return;
    const confirmed = window.confirm(
      `${name} için kağıt sıfırlansın mı? Bu isim tekrar seçilebilir hale gelir ve yeni bir PIN belirlenir. Eşleşme değişmez.`,
    );
    if (!confirmed) return;
    setBusyId(participantId);
    try {
      await roomApi.resetClaim(roomId, participantId, organizerKey);
      await load(organizerKey);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusyId(null);
    }
  };

  if (error && !room) {
    return (
      <section className="card stack center">
        <h2 className="card-title">Oda bulunamadı 🥶</h2>
        <p>{error}</p>
        <Link className="btn btn-primary" href="/">
          Ana sayfa
        </Link>
      </section>
    );
  }
  if (!room) return <p className="loading">Oda yükleniyor…</p>;

  if (!room.isOrganizer) {
    return (
      <section className="card stack center">
        <h2 className="card-title">Organizatör linki geçersiz</h2>
        <p>Bu sayfa sadece odayı oluşturan kişinin linkiyle açılır.</p>
        <Link className="btn btn-primary" href={`/oda/${roomId}`}>
          Odaya git
        </Link>
      </section>
    );
  }

  const claimedCount = room.participants.filter((p) => p.claimed).length;
  const participantUrl = roomLinks(window.location.origin, roomId, organizerKey ?? "").participantUrl;

  return (
    <section className="card stack">
      <div className="room-header">
        <h2 className="card-title">{room.title}</h2>
        <span className="badge">Organizatör</span>
      </div>
      <CopyField label="Paylaşılacak link" value={participantUrl} />
      <p className="step-title">
        {claimedCount}/{room.participants.length} kişi kağıdını çekti
      </p>
      <ul className="admin-list">
        {room.participants.map((p) => (
          <li key={p.id}>
            <span className="person-name">{p.name}</span>
            <span className="row">
              <span className={`status ${p.claimed ? "ok" : ""}`}>
                {p.locked ? "🔒 kilitli" : p.claimed ? "✓ çekti" : "bekliyor"}
              </span>
              {(p.claimed || p.locked) && (
                <button
                  className="btn btn-small btn-ghost"
                  disabled={busyId === p.id}
                  onClick={() => reset(p.id, p.name)}
                >
                  Sıfırla
                </button>
              )}
            </span>
          </li>
        ))}
      </ul>
      {error && <p className="alert">{error}</p>}
      <p className="hint">
        Organizatör olarak sen de kimin kime çıktığını göremezsin. Sıfırlama yalnızca ismi tekrar seçilebilir yapar;
        eşleşmeyi değiştirmez.
      </p>
    </section>
  );
}
