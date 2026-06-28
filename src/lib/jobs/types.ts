export type JobStatus =
  | "queued"
  | "downloading"
  | "uploading"
  | "processing"
  | "watermarking"
  | "done"
  | "failed";

export type FaceSource = "upload" | "avatar";
export type VideoSource = "upload" | "url" | "trending";
export type JobMode = "faceswap" | "reaction";

export interface Job {
  id: string;
  user_id: string;
  mode: JobMode;
  status: JobStatus;
  face_source: FaceSource;
  face_image_path: string | null;
  avatar_id: string | null;
  video_source: VideoSource;
  source_url: string | null;
  source_video_path: string | null;
  trending_id: string | null;
  provider: string;
  provider_job_id: string | null;
  resolution: string;
  duration_seconds: number | null;
  output_path: string | null;
  watermarked: boolean;
  cost_estimate_cents: number | null;
  retries: number;
  error: string | null;
  created_at: string;
  completed_at: string | null;
}

export interface CreateJobInput {
  faceSource: FaceSource;
  faceImagePath?: string;
  avatarId?: string;
  videoSource: VideoSource;
  sourceVideoPath?: string;
  sourceUrl?: string;
  trendingId?: string;
  watermarked?: boolean;
}

export const JOB_STATUS_LABELS: Record<JobStatus, string> = {
  queued: "Queued",
  downloading: "Downloading video",
  uploading: "Preparing files",
  processing: "Generating your video",
  watermarking: "Adding watermark",
  done: "Done",
  failed: "Failed",
};

/** Valid state transitions per §11 */
export const JOB_TRANSITIONS: Record<JobStatus, JobStatus[]> = {
  queued: ["downloading", "uploading", "failed"],
  downloading: ["uploading", "failed"],
  uploading: ["processing", "failed"],
  processing: ["watermarking", "done", "failed"],
  watermarking: ["done", "failed"],
  done: [],
  failed: [],
};

export function nextStatusForVideoSource(
  current: JobStatus,
  videoSource: VideoSource,
): JobStatus | null {
  if (current !== "queued") return null;
  if (videoSource === "url") return "downloading";
  return "uploading";
}
