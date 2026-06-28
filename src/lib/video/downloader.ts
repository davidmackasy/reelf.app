export interface DownloadResult {
  videoUrl: string;
  durationSeconds: number;
  thumbnailUrl?: string;
}

const MAX_DURATION_SECONDS = 30;

/**
 * Pre-flight URL resolution. Production uses Apify/RapidAPI; dev passes through.
 */
export async function resolveVideoUrl(url: string): Promise<{
  valid: boolean;
  thumbnail?: string;
  durationSeconds?: number;
  error?: string;
}> {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");

    const allowed = ["tiktok.com", "instagram.com", "vm.tiktok.com", "vt.tiktok.com"];
    const isAllowed = allowed.some(
      (h) => host === h || host.endsWith(`.${h}`),
    );

    if (!isAllowed) {
      return { valid: false, error: "Only TikTok and Instagram URLs are supported" };
    }

    // Phase 2 proto: assume valid; real downloader validates duration/size
    return { valid: true, durationSeconds: 15 };
  } catch {
    return { valid: false, error: "Invalid URL" };
  }
}

/**
 * Download video from social URL. Phase 2 proto returns the URL as-is when
 * downloader isn't configured; production swaps in Apify/RapidAPI.
 */
export async function downloadVideo(url: string): Promise<DownloadResult> {
  const resolved = await resolveVideoUrl(url);
  if (!resolved.valid) {
    throw new Error(resolved.error ?? "URL could not be resolved");
  }

  if (process.env.VIDEO_DOWNLOADER_API_KEY) {
    // TODO: wire Apify/RapidAPI downloader
    throw new Error("Paid downloader not yet wired — use upload or Trending");
  }

  // Proto fallback: pass URL through (works for direct MP4 links in dev)
  const duration = resolved.durationSeconds ?? 15;
  if (duration > MAX_DURATION_SECONDS) {
    throw new Error(`Video exceeds ${MAX_DURATION_SECONDS}s limit`);
  }

  return {
    videoUrl: url,
    durationSeconds: duration,
  };
}
