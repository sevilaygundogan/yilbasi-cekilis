"use client";

import Link from "next/link";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { deviceMemory, type SavedIdentity } from "../deviceMemory";
import { drawFlow, initialDrawState } from "../drawFlow";
import { ApiError, roomApi, type RoomOverview } from "../roomApi";
import { DrawStage } from "./DrawStage";

const SHUFFLE_DURATION_MS = 2800;

export function RoomView({ roomId }: { roomId: string }) {
  const [room, setRoom] = useState<RoomOverview | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [identity, setIdentity] = useState<SavedIdentity | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pin, setPin] = useState("");
  const [draw, dispatch] = useReducer(drawFlow, initialDrawState);
  const shuffleTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const loadRoom = useCallback(async () => {
    try {
      setRoom(await roomApi.fetchRoom(roomId));
    } catch (e) {
      setLoadError((e as Error).message);
    }
  }, [roomId]);

  useEffect(() => {
    loadRoom();
    setIdentity(deviceMemory.identity(roomId));
    return () => clearTimeout(shuffleTimer.current);
  }, [roomId, loadRoom]);

  const me = room?.participants.find((p) => p.id === identity?.participantId) ?? null;
  const selected = room?.participants.find((p) => p.id === selectedId) ?? null;

  const startDraw = async (participantId: string, pinToUse: string) => {
    dispatch({ type: "start" });
    clearTimeout(shuffleTimer.current);
    shuffleTimer.current = setTimeout(() => dispatch({ type: "shuffleFinished" }), SHUFFLE_DURATION_MS);
    try {
      const assignment = await roomApi.revealAssignment(roomId, participantId, pinToUse);
      const saved = { participantId, pin: pinToUse };
      deviceMemory.rememberIdentity(roomId, saved);
      setIdentity(saved);
      setPin("");
      dispatch({ type: "answerArrived", assignment });
      loadRoom();
    } catch (e) {
      clearTimeout(shuffleTimer.current);
      dispatch({ type: "failed", message: describeFailure(e) });
      if (e instanceof ApiError && e.code === "WRONG_PIN" && identity?.participantId === participantId) {
        forgetMe();
      }
      loadRoom();
    }
  };

  const forgetMe = () => {
    deviceMemory.forgetIdentity(roomId);
    setIdentity(null);
    setSelectedId(null);
  };

  if (loadError) {
    return (
      <section className="card stack center">
        <h2 className="card-title">Oda bulunamadı 🥶</h2>
        <p>{loadError}</p>
        <Link className="btn btn-primary" href="/">
          Yeni oda oluştur
        </Link>
      </section>
    );
  }

  if (!room) return <p className="loading">Oda yükleniyor…</p>;

  const claimedCount = room.participants.filter((p) => p.claimed).length;
  const names = room.participants.map((p) => p.name);

  return (
    <>
      <section className="card stack">
        <div className="room-header">
          <h2 className="card-title">{room.title}</h2>
          <span className="badge">
            {claimedCount}/{room.participants.length} kişi kağıdını çekti
          </span>
        </div>

        {me ? (
          <div className="stack center">
            <p className="welcome">
              Merhaba <strong>{me.name}</strong> 👋
            </p>
            <button
              className="btn btn-primary btn-big"
              onClick={() => identity && startDraw(identity.participantId, identity.pin)}
            >
              {me.claimed ? "Kağıdımı tekrar aç 📜" : "Çekilişi başlat 🎁"}
            </button>
            <button className="link" onClick={forgetMe}>
              Ben {me.name} değilim
            </button>
          </div>
        ) : (
          <IdentityPicker
            room={room}
            selectedId={selectedId}
            onSelect={(id) => {
              setSelectedId(id);
              setPin("");
            }}
          />
        )}

        {!me && selected && (
          <form
            className="stack pin-form"
            onSubmit={(e) => {
              e.preventDefault();
              startDraw(selected.id, pin);
            }}
          >
            {selected.locked ? (
              <p className="alert">
                {selected.name} için çok fazla hatalı PIN girildi. Organizatörden sıfırlamasını iste.
              </p>
            ) : (
              <>
                <label className="field">
                  <span>
                    {selected.claimed
                      ? `"${selected.name}" ismi alınmış. Sen isen PIN'ini gir:`
                      : `${selected.name}, kendine 4-6 haneli bir PIN belirle. Kağıdına tekrar bakmak için lazım olacak.`}
                  </span>
                  <input
                    className="pin-input"
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="••••"
                    autoFocus
                  />
                </label>
                <button className="btn btn-primary btn-big" disabled={pin.length < 4}>
                  {selected.claimed ? "Kağıdımı aç 📜" : "Çekilişi başlat 🎁"}
                </button>
              </>
            )}
          </form>
        )}

        {draw.error && <p className="alert">{draw.error}</p>}
      </section>

      <p className="footnote">
        Eşleşmeler oda kurulurken gizlice yapıldı. Herkes sadece kendi kağıdını görebilir — organizatör dahil.
      </p>

      <DrawStage
        state={draw}
        names={names}
        onOpen={() => dispatch({ type: "openPaper" })}
        onClose={() => dispatch({ type: "close" })}
      />
    </>
  );
}

function IdentityPicker({
  room,
  selectedId,
  onSelect,
}: {
  room: RoomOverview;
  selectedId: string | null;
  onSelect: (participantId: string) => void;
}) {
  return (
    <div className="stack">
      <p className="step-title">Sen kimsin?</p>
      <ul className="people">
        {room.participants.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              className={`person ${selectedId === p.id ? "selected" : ""} ${p.claimed ? "claimed" : ""}`}
              onClick={() => onSelect(p.id)}
              aria-pressed={selectedId === p.id}
            >
              <span className="person-name">{p.name}</span>
              <span className="person-status">{p.locked ? "🔒" : p.claimed ? "✓ çekti" : "🎁"}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function describeFailure(error: unknown): string {
  if (error instanceof ApiError && error.code === "WRONG_PIN" && error.remainingAttempts !== undefined) {
    return `PIN hatalı. ${error.remainingAttempts} deneme hakkın kaldı.`;
  }
  return (error as Error).message;
}
