"use client";

import { useState } from "react";

export function CopyField({ label, value, hint }: { label: string; value: string; hint?: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt("Kopyala:", value);
    }
  };

  return (
    <div className="copy-field">
      <span className="copy-label">{label}</span>
      <div className="copy-row">
        <input readOnly value={value} onFocus={(e) => e.currentTarget.select()} aria-label={label} />
        <button type="button" className="btn btn-small" onClick={copy}>
          {copied ? "Kopyalandı ✓" : "Kopyala"}
        </button>
      </div>
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
}
