"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { deviceMemory, type OrganizedRoom } from "../deviceMemory";
import { roomApi } from "../roomApi";
import { roomLinks } from "../roomLinks";
import { CopyField } from "./CopyField";

const MIN_PEOPLE = 3;

export function CreateRoomForm() {
  const [title, setTitle] = useState("Yılbaşı Çekilişi");
  const [namesText, setNamesText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<{ participantUrl: string; organizerUrl: string } | null>(null);
  const [myRooms, setMyRooms] = useState<OrganizedRoom[]>([]);

  useEffect(() => setMyRooms(deviceMemory.organizedRooms()), []);

  const names = useMemo(
    () => namesText.split(/\n|,/).map((n) => n.trim()).filter(Boolean),
    [namesText],
  );

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const { roomId, organizerKey } = await roomApi.createRoom(title, names);
      const links = roomLinks(window.location.origin, roomId, organizerKey);
      deviceMemory.rememberOrganizedRoom({ roomId, title, organizerUrl: links.organizerUrl });
      setCreated(links);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  if (created) {
    return (
      <section className="card stack">
        <h2 className="card-title">Oda hazır! 🎉</h2>
        <p>Çekiliş yapıldı ve eşleşmeler kilitlendi. Kimse — sen dahil — kimin kime çıktığını göremez.</p>
        <CopyField
          label="Herkesle paylaşılacak link"
          value={created.participantUrl}
          hint="Bu linki gruba at. Herkes kendi ismini seçip kağıdını çekecek."
        />
        <CopyField
          label="Senin organizatör linkin (gizli tut)"
          value={created.organizerUrl}
          hint="Biri PIN'ini unutursa ya da yanlış ismi seçerse buradan sıfırlayabilirsin. Bu cihaz da hatırlayacak."
        />
        <div className="row">
          <a className="btn btn-primary" href={created.participantUrl}>
            Odaya git 🎄
          </a>
          <a className="btn btn-ghost" href={created.organizerUrl}>
            Yönetim sayfası
          </a>
        </div>
      </section>
    );
  }

  return (
    <>
      <form className="card stack" onSubmit={submit}>
        <h2 className="card-title">Yeni çekiliş odası</h2>
        <label className="field">
          <span>Oda adı</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={60} required />
        </label>
        <label className="field">
          <span>Katılımcılar</span>
          <textarea
            value={namesText}
            onChange={(e) => setNamesText(e.target.value)}
            rows={7}
            placeholder={"Her satıra bir isim\nAyşe\nMehmet\nZeynep"}
          />
        </label>
        {names.length > 0 && (
          <ul className="chips" aria-label="Eklenen isimler">
            {names.map((name, i) => (
              <li key={`${name}-${i}`} className="chip">
                {name}
              </li>
            ))}
          </ul>
        )}
        <p className="hint">
          {names.length} kişi
          {names.length < MIN_PEOPLE && ` · en az ${MIN_PEOPLE} kişi gerekli`}
        </p>
        {error && <p className="alert">{error}</p>}
        <button className="btn btn-primary btn-big" disabled={submitting || names.length < MIN_PEOPLE}>
          {submitting ? "Hazırlanıyor…" : "Odayı oluştur ve çekilişi yap 🎁"}
        </button>
      </form>

      {myRooms.length > 0 && (
        <section className="card stack">
          <h2 className="card-title small">Bu cihazda oluşturduğun odalar</h2>
          <ul className="room-list">
            {myRooms.map((room) => (
              <li key={room.roomId}>
                <span>{room.title}</span>
                <span className="row">
                  <Link className="link" href={`/oda/${room.roomId}`}>
                    Oda
                  </Link>
                  <a className="link" href={room.organizerUrl}>
                    Yönet
                  </a>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
