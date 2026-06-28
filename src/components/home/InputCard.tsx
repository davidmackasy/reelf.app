"use client";

import { useCallback, useRef } from "react";
import Image from "next/image";

interface InputCardProps {
  title: string;
  icon: React.ReactNode;
  helper: string;
  dividerLabel: string;
  previewUrl?: string | null;
  previewType?: "image" | "video";
  onFileSelect: (file: File) => void;
  children?: React.ReactNode;
}

export function InputCard({
  title,
  icon,
  helper,
  dividerLabel,
  previewUrl,
  previewType = "image",
  onFileSelect,
  children,
}: InputCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file) onFileSelect(file);
    },
    [onFileSelect],
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) onFileSelect(file);
    },
    [onFileSelect],
  );

  return (
    <div
      className="flex flex-1 flex-col rounded-[var(--radius-lg)] border border-dashed border-border-dashed bg-surface p-6 shadow-card transition-shadow hover:shadow-hover"
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >
      <p className="mb-4 text-center text-sm font-medium">{title}</p>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="flex flex-1 flex-col items-center justify-center gap-3 rounded-[var(--radius-md)] py-6 transition-colors hover:bg-background/60"
      >
        {previewUrl ? (
          previewType === "image" ? (
            <div className="relative h-32 w-32 overflow-hidden rounded-[var(--radius-md)]">
              <Image src={previewUrl} alt="Preview" fill className="object-cover" unoptimized />
            </div>
          ) : (
            <video
              src={previewUrl}
              className="h-32 w-full max-w-[200px] rounded-[var(--radius-md)] object-cover"
              muted
              playsInline
            />
          )
        ) : (
          <>
            <span className="text-muted">{icon}</span>
            <span className="text-center text-sm text-muted">{helper}</span>
          </>
        )}
      </button>

      <input
        ref={inputRef}
        type="file"
        accept={previewType === "image" ? "image/*" : "video/*"}
        className="hidden"
        onChange={handleChange}
      />

      <div className="my-4 flex items-center gap-3">
        <div className="h-px flex-1 bg-border" />
        <span className="text-[var(--text-divider)] uppercase tracking-[0.1em] text-muted">
          {dividerLabel}
        </span>
        <div className="h-px flex-1 bg-border" />
      </div>

      {children}
    </div>
  );
}
