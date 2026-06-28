"use client";

import { useEffect, useState } from "react";
import type { Generation } from "@/lib/generations/types";
import { TOOL_LABELS } from "@/lib/generations/types";

export default function CreationsPage() {
  const [generations, setGenerations] = useState<Generation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/generations")
      .then((r) => r.json())
      .then((d) => setGenerations(d.generations ?? []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-2xl font-semibold tracking-tight">My Creations</h1>
      <p className="mt-1 text-sm text-[var(--studio-muted)]">
        Everything you make across Reelf Studio — one place.
      </p>

      {loading && (
        <p className="mt-12 text-center text-[var(--studio-muted)]">Loading…</p>
      )}

      {!loading && generations.length === 0 && (
        <div className="studio-card mt-12 p-12 text-center">
          <p className="text-[var(--studio-muted)]">No creations yet.</p>
          <a href="/swap" className="mt-4 inline-block text-sm underline">
            Make your first face swap →
          </a>
        </div>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {generations.map((gen) => (
          <article key={gen.id} className="studio-card overflow-hidden">
            <div className="aspect-[9/16] bg-[var(--studio-surface-hover)]">
              {gen.output_url && gen.tool === "faceswap" ? (
                <video
                  src={gen.output_url}
                  className="h-full w-full object-cover"
                  muted
                  playsInline
                  controls
                />
              ) : gen.thumbnail_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={gen.thumbnail_url}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-[var(--studio-muted)]">
                  {gen.status === "processing" ? "Processing…" : "No preview"}
                </div>
              )}
            </div>
            <div className="p-3">
              <p className="text-sm font-medium">{TOOL_LABELS[gen.tool]}</p>
              <p className="mt-0.5 text-xs text-[var(--studio-muted)]">
                {new Date(gen.created_at).toLocaleString()}
              </p>
              {gen.output_url && (
                <a
                  href={gen.output_url}
                  download
                  className="mt-2 inline-block text-xs underline"
                >
                  Download
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
