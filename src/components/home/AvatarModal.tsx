"use client";

import { useState } from "react";
import Image from "next/image";
import { AVATAR_STYLE_TILES } from "@/lib/avatars/style-tiles";
import type { AvatarStyle } from "@/lib/providers/avatar/types";

interface AvatarModalProps {
  open: boolean;
  onClose: () => void;
  onGenerated: (imageUrl: string, avatarId: string) => void;
}

export function AvatarModal({ open, onClose, onGenerated }: AvatarModalProps) {
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState<AvatarStyle>("iphone_selfie");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleGenerate() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/avatars/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, style }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Generation failed");
      onGenerated(data.imageUrl, data.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-[var(--radius-lg)] bg-surface p-6 shadow-modal">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 text-muted hover:text-primary"
          aria-label="Close"
        >
          ✕
        </button>

        <h2 className="text-xl font-semibold">Generate AI avatar</h2>
        <p className="mt-1 text-sm text-muted">
          Describe the character you want. We&apos;ll create a 1080×1920 portrait you can use as your face.
        </p>

        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="A confident woman in her late 20s with shoulder-length dark hair, soft natural makeup, wearing a cream sweater."
          className="mt-4 w-full resize-none rounded-[var(--radius-md)] border border-border bg-background/40 p-3 text-sm outline-none focus:border-primary"
          rows={4}
        />

        <p className="mt-4 text-[var(--text-divider)] uppercase tracking-[0.1em] text-muted">Style</p>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {AVATAR_STYLE_TILES.map((tile) => {
            const selected = style === tile.id;
            return (
              <button
                key={tile.id}
                type="button"
                onClick={() => setStyle(tile.id)}
                className="group flex flex-col items-center gap-1.5"
              >
                <div
                  className={`relative aspect-[3/4] w-full overflow-hidden rounded-[var(--radius-md)] border-2 transition-all ${
                    selected
                      ? "border-primary shadow-hover"
                      : "border-border group-hover:border-primary/40"
                  }`}
                >
                  <Image
                    src={tile.imageSrc}
                    alt={tile.label}
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                </div>
                <span
                  className={`text-center text-[11px] leading-tight ${
                    selected ? "font-semibold text-primary" : "text-muted"
                  }`}
                >
                  {tile.label}
                </span>
              </button>
            );
          })}
        </div>

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

        <button
          type="button"
          disabled={loading || prompt.length < 10}
          onClick={handleGenerate}
          className="mt-6 w-full rounded-full bg-primary py-3 text-sm font-medium text-white disabled:bg-disabled-bg disabled:text-disabled"
        >
          {loading ? "Generating…" : "Generate"}
        </button>

        <p className="mt-3 text-center text-xs text-muted">
          Free for subscribers. Safety filter is always on.
        </p>
      </div>
    </div>
  );
}
