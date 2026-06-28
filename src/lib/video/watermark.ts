/**
 * Free-tier watermark via ffmpeg. Skipped when R2/ffmpeg not configured.
 * Production: download output → overlay watermark → re-upload to R2.
 */
export async function applyWatermark(
  videoUrl: string,
  outputKey: string,
): Promise<string> {
  if (!process.env.FFMPEG_PATH && process.env.NODE_ENV === "production") {
    console.warn("[watermark] ffmpeg not configured, returning unwatermarked");
    return videoUrl;
  }

  // Phase 2 stub: return source URL; wire ffmpeg in production deploy
  console.log(`[watermark] stub — would watermark ${videoUrl} → ${outputKey}`);
  return videoUrl;
}
