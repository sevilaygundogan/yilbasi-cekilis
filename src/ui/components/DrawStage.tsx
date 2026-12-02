"use client";

import { useEffect, useMemo, useState } from "react";
import type { DrawState } from "../drawFlow";

interface Props {
  state: DrawState;
  names: string[];
  onOpen: () => void;
  onClose: () => void;
}

const CONFETTI_COLORS = ["#f2c14e", "#c8102e", "#ffffff", "#2e8b57", "#ffd9a0"];

export function DrawStage({ state, names, onOpen, onClose }: Props) {
  if (state.phase === "idle") return null;

  return (
    <div className="stage-backdrop" role="dialog" aria-modal="true" aria-label="Çekiliş">
      <div className="stage">
        {state.phase === "shuffling" && <Shuffling names={names} />}
        {state.phase === "paper" && <FoldedPaper onOpen={onOpen} />}
        {state.phase === "opened" && state.assignment && (
          <OpenedPaper
            giverName={state.assignment.giverName}
            receiverName={state.assignment.receiverName}
            onClose={onClose}
          />
        )}
      </div>
    </div>
  );
}

function Shuffling({ names }: { names: string[] }) {
  const [tickerName, setTickerName] = useState(names[0] ?? "");
  const slips = useMemo(
    () =>
      Array.from({ length: Math.min(12, Math.max(6, names.length)) }, (_, i) => ({
        name: names[i % names.length],
        dx: (Math.random() - 0.5) * 220,
        height: 90 + Math.random() * 90,
        rotation: (Math.random() - 0.5) * 540,
        delay: Math.random() * 0.9,
        duration: 0.8 + Math.random() * 0.6,
      })),
    [names],
  );

  useEffect(() => {
    const id = setInterval(() => {
      setTickerName(names[Math.floor(Math.random() * names.length)]);
    }, 90);
    return () => clearInterval(id);
  }, [names]);

  return (
    <div className="shuffle">
      <p className="stage-caption">İsimler karıştırılıyor…</p>
      <p className="ticker" aria-hidden="true">
        {tickerName}
      </p>
      <div className="sack-area">
        {slips.map((slip, i) => (
          <span
            key={i}
            className="slip"
            style={
              {
                "--dx": `${slip.dx}px`,
                "--h": `${slip.height}px`,
                "--rot": `${slip.rotation}deg`,
                animationDelay: `${slip.delay}s`,
                animationDuration: `${slip.duration}s`,
              } as React.CSSProperties
            }
          >
            {slip.name}
          </span>
        ))}
        <div className="sack">
          <div className="sack-tie" />
          <span className="sack-star">★</span>
        </div>
      </div>
    </div>
  );
}

function FoldedPaper({ onOpen }: { onOpen: () => void }) {
  return (
    <div className="paper-stage">
      <p className="stage-caption">Kağıdın geldi!</p>
      <button type="button" className="folded-paper" onClick={onOpen} aria-label="Kağıdı aç">
        <span className="fold-line" />
        <span className="seal">❄</span>
      </button>
      <p className="hint">Açmak için kağıda dokun</p>
    </div>
  );
}

function OpenedPaper({
  giverName,
  receiverName,
  onClose,
}: {
  giverName: string;
  receiverName: string;
  onClose: () => void;
}) {
  const confetti = useMemo(
    () =>
      Array.from({ length: 40 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.6,
        duration: 1.8 + Math.random() * 1.6,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        rotation: Math.random() * 360,
      })),
    [],
  );

  return (
    <div className="paper-stage">
      <div className="confetti" aria-hidden="true">
        {confetti.map((c, i) => (
          <span
            key={i}
            style={
              {
                left: `${c.left}%`,
                background: c.color,
                animationDelay: `${c.delay}s`,
                animationDuration: `${c.duration}s`,
                "--rot": `${c.rotation}deg`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
      <div className="open-paper">
        <p className="paper-greeting">Sevgili {giverName},</p>
        <p className="paper-label">hediye alacağın kişi</p>
        <p className="paper-name">{receiverName}</p>
        <p className="paper-footer">🤫 Bu sır sende kalsın</p>
      </div>
      <button type="button" className="btn btn-ghost" onClick={onClose}>
        Kağıdı katla
      </button>
    </div>
  );
}
