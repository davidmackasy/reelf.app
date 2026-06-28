import type { Job } from "./types";
import { downloadVideo } from "@/lib/video/downloader";
import { getPublicUrl, isR2Configured, uploadFromUrl } from "@/lib/storage/r2";
import { assertHttpsMediaUrl, isHttpsMediaUrl } from "@/lib/media/validate-url";
import { getJob, updateJob } from "./store";

export interface ResolvedMediaUrls {
  faceUrl: string;
  videoUrl: string;
}

/**
 * Normalize face + video into public https:// URLs before the swap call.
 * Upload and avatar sources both land here as the same shape.
 */
export async function resolveJobMediaUrls(jobId: string): Promise<ResolvedMediaUrls> {
  const job = getJob(jobId);
  if (!job) throw new Error(`Job ${jobId} not found`);

  let faceUrl = resolveFaceUrlFromJob(job);
  let videoUrl = resolveVideoUrlFromJob(job);

  if (job.video_source === "url" && job.source_url) {
    updateJob(jobId, { status: "downloading" });
    const result = await downloadVideo(job.source_url);
    updateJob(jobId, {
      duration_seconds: result.durationSeconds,
      source_video_path: result.videoUrl,
    });
    videoUrl = result.videoUrl;
  }

  updateJob(jobId, { status: "uploading" });

  if (isR2Configured()) {
    faceUrl = await ensurePublicUrl(faceUrl, `jobs/${jobId}/face.jpg`, jobId, "face");
    videoUrl = await ensurePublicUrl(
      videoUrl,
      `jobs/${jobId}/source.mp4`,
      jobId,
      "video",
    );
  }

  assertHttpsMediaUrl(faceUrl, "Face image URL");
  assertHttpsMediaUrl(videoUrl, "Video URL");

  updateJob(jobId, { face_image_path: faceUrl });

  return { faceUrl, videoUrl };
}

/** Both upload + avatar must provide face_image_path as a public https URL at job creation. */
function resolveFaceUrlFromJob(job: Job): string {
  const url = job.face_image_path;
  if (!url) {
    if (job.face_source === "avatar") {
      throw new Error(
        "Face image URL is missing — generated avatar URL was not saved on the job",
      );
    }
    throw new Error("Face image URL is missing");
  }
  if (!isHttpsMediaUrl(url)) {
    throw new Error(
      "Face image URL must be a public https:// URL — re-upload or regenerate your avatar",
    );
  }
  return url.trim();
}

function resolveVideoUrlFromJob(job: Job): string {
  const url = job.source_video_path ?? job.source_url;
  if (!url) {
    throw new Error("Video URL is missing");
  }
  if (job.video_source === "upload" && !isHttpsMediaUrl(url)) {
    throw new Error(
      "Video URL must be a public https:// URL — re-upload your video",
    );
  }
  return url.trim();
}

async function ensurePublicUrl(
  url: string,
  storageKey: string,
  jobId: string,
  kind: "face" | "video",
): Promise<string> {
  if (!isHttpsMediaUrl(url)) {
    return getPublicUrl(url);
  }

  const r2Public = process.env.R2_PUBLIC_URL ?? "";
  if (r2Public && url.includes(r2Public.replace(/\/$/, ""))) {
    return url;
  }

  const uploaded = await uploadFromUrl(storageKey, url);
  if (kind === "face") {
    updateJob(jobId, { face_image_path: storageKey });
  } else {
    updateJob(jobId, { source_video_path: storageKey });
  }
  return uploaded;
}
