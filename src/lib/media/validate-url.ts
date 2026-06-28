/** Require a non-empty public HTTPS URL for fal.ai and other providers. */
export function assertHttpsMediaUrl(
  value: unknown,
  label: string,
): asserts value is string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`${label} is missing`);
  }
  const trimmed = value.trim();
  if (!trimmed.startsWith("https://")) {
    throw new Error(
      `${label} must be a public https:// URL (got ${describeValue(trimmed)})`,
    );
  }
}

export function isHttpsMediaUrl(value: unknown): value is string {
  return typeof value === "string" && value.trim().startsWith("https://");
}

function describeValue(value: string): string {
  if (value.startsWith("blob:")) return "browser blob URL — upload the file first";
  if (value.startsWith("data:")) return "data URI";
  if (!value.includes("://")) return "storage path, not a URL";
  return value.slice(0, 48) + (value.length > 48 ? "…" : "");
}

export function logSwapPayload(imageUrl: string, videoUrl: string): void {
  console.log("[pixverse] swap payload:", {
    image_url: imageUrl,
    video_url: videoUrl,
    image_url_ok: isHttpsMediaUrl(imageUrl),
    video_url_ok: isHttpsMediaUrl(videoUrl),
  });
}
