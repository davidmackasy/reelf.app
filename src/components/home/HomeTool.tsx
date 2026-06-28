"use client";

import { useCallback, useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { Hero } from "@/components/home/Hero";
import { InputCard } from "@/components/home/InputCard";
import { GenerateButton } from "@/components/home/GenerateButton";
import { TrendingShelf } from "@/components/home/TrendingShelf";
import { AvatarModal } from "@/components/home/AvatarModal";
import { ResultModal } from "@/components/home/ResultModal";
import type { JobStatus } from "@/lib/jobs/types";

interface TrendingVideo {
  id: string;
  title: string;
  thumbnailUrl: string;
  videoPath: string;
}

interface FaceInput {
  source: "upload" | "avatar";
  previewUrl: string;
  /** Public https URL used by the swap API */
  imageUrl: string;
  avatarId?: string;
}

interface VideoInput {
  source: "upload" | "url" | "trending";
  previewUrl?: string;
  /** Public https URL used by the swap API */
  videoUrl: string;
  trendingId?: string;
}

async function uploadMediaFile(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/uploads/media", { method: "POST", body: form });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Upload failed");
  if (!data.url?.startsWith("https://")) {
    throw new Error("Upload did not return a public URL");
  }
  return data.url as string;
}

function PhotoIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <path d="M21 15l-5-5L5 21" />
    </svg>
  );
}

function VideoIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="2" y="4" width="15" height="16" rx="2" />
      <path d="M17 8l5-3v14l-5-3" />
    </svg>
  );
}

export function HomeTool() {
  const [face, setFace] = useState<FaceInput | null>(null);
  const [video, setVideo] = useState<VideoInput | null>(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [trending, setTrending] = useState<TrendingVideo[]>([]);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [jobId, setJobId] = useState<string | null>(null);
  const [jobStatus, setJobStatus] = useState<JobStatus>("queued");
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [jobError, setJobError] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);

  useEffect(() => {
    fetch("/api/trending")
      .then((r) => r.json())
      .then((d) => setTrending(d.videos ?? []))
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (!jobId || jobId === "error") return;
    const interval = setInterval(async () => {
      const res = await fetch(`/api/jobs/${jobId}`);
      const data = await res.json();
      setJobStatus(data.status);
      if (data.outputUrl) setOutputUrl(data.outputUrl);
      if (data.error) setJobError(data.error);
      if (data.status === "done" || data.status === "failed") {
        clearInterval(interval);
        setGenerating(false);
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [jobId]);

  const handleFaceUpload = useCallback(async (file: File) => {
    const previewUrl = URL.createObjectURL(file);
    try {
      const imageUrl = await uploadMediaFile(file);
      setFace({ source: "upload", previewUrl, imageUrl });
    } catch (err) {
      URL.revokeObjectURL(previewUrl);
      setJobError(err instanceof Error ? err.message : "Photo upload failed");
      setJobId("error");
    }
  }, []);

  const handleVideoUpload = useCallback(async (file: File) => {
    const previewUrl = URL.createObjectURL(file);
    try {
      const publicUrl = await uploadMediaFile(file);
      setVideo({ source: "upload", previewUrl, videoUrl: publicUrl });
    } catch (err) {
      URL.revokeObjectURL(previewUrl);
      setJobError(err instanceof Error ? err.message : "Video upload failed");
      setJobId("error");
    }
  }, []);

  const handleUrlPaste = useCallback(async () => {
    if (!videoUrl.trim()) return;
    const res = await fetch("/api/resolve-url", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: videoUrl }),
    });
    const data = await res.json();
    if (data.valid) {
      setVideo({ source: "url", videoUrl: videoUrl.trim() });
    }
  }, [videoUrl]);

  const handleTrendingSelect = useCallback((v: TrendingVideo) => {
    setVideo({
      source: "trending",
      previewUrl: v.videoPath,
      videoUrl: v.videoPath,
      trendingId: v.id,
    });
  }, []);

  const handleAvatarGenerated = useCallback((imageUrl: string, avatarId: string) => {
    if (!imageUrl.startsWith("https://")) {
      setJobError("Generated avatar did not return a public image URL");
      setJobId("error");
      return;
    }
    setFace({ source: "avatar", previewUrl: imageUrl, imageUrl, avatarId });
  }, []);

  const ready = !!face && !!video && consent;

  async function handleGenerate() {
    if (!face || !video) return;
    setGenerating(true);
    setJobError(null);
    setOutputUrl(null);

    const body: Record<string, string> = {
      faceSource: face.source,
      faceImageUrl: face.imageUrl,
      videoSource: video.source,
      sourceVideoUrl: video.videoUrl,
    };

    if (face.source === "avatar" && face.avatarId) {
      body.avatarId = face.avatarId;
    }
    if (video.source === "url") {
      body.sourceUrl = video.videoUrl;
    }
    if (video.source === "trending" && video.trendingId) {
      body.trendingId = video.trendingId;
    }

    const res = await fetch("/api/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await res.json();
    if (!res.ok) {
      setGenerating(false);
      setJobError(typeof data.error === "string" ? data.error : "Failed to start");
      setJobId("error");
      return;
    }

    setJobId(data.jobId);
    setJobStatus(data.status);
  }

  return (
    <div className="mx-auto min-h-screen max-w-[var(--max-width-content)] px-[var(--spacing-page)] pb-16">
      <Header />

      <Hero />

      <div className="flex flex-col gap-4 sm:flex-row">
        <InputCard
          title="Your photo"
          icon={<PhotoIcon />}
          helper="Drop an image or click to upload"
          dividerLabel="Or generate"
          previewUrl={face?.previewUrl}
          previewType="image"
          onFileSelect={handleFaceUpload}
        >
          <button
            type="button"
            onClick={() => setAvatarOpen(true)}
            className="w-full rounded-full border border-border py-2.5 text-sm font-medium transition-colors hover:border-primary/40"
          >
            ✦ Generate AI avatar
          </button>
        </InputCard>

        <InputCard
          title="Source video"
          icon={<VideoIcon />}
          helper="Drop a video or click to upload"
          dividerLabel="Or paste link"
          previewUrl={video?.previewUrl}
          previewType="video"
          onFileSelect={handleVideoUpload}
        >
          <div className="flex gap-2">
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="TikTok or Instagram URL"
              className="flex-1 rounded-full border border-border px-4 py-2.5 text-sm outline-none focus:border-primary"
            />
            <button
              type="button"
              onClick={handleUrlPaste}
              className="rounded-full border border-border px-4 py-2.5 text-sm hover:border-primary/40"
            >
              Add
            </button>
          </div>
        </InputCard>
      </div>

      <label className="mt-4 flex items-start gap-2 text-sm text-muted">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5"
        />
        <span>
          I confirm I have the right to use this face and video, and won&apos;t use Reelf for deceptive impersonation.
        </span>
      </label>

      <GenerateButton ready={ready} loading={generating} onClick={handleGenerate} />

      <TrendingShelf
        videos={trending}
        selectedId={video?.trendingId}
        onSelect={handleTrendingSelect}
      />

      <AvatarModal
        open={avatarOpen}
        onClose={() => setAvatarOpen(false)}
        onGenerated={handleAvatarGenerated}
      />

      <ResultModal
        open={!!jobId}
        status={jobStatus}
        outputUrl={outputUrl}
        error={jobError}
        onClose={() => {
          setJobId(null);
          setJobStatus("queued");
        }}
        onRetry={handleGenerate}
      />
    </div>
  );
}
