import type { Job, CreateJobInput } from "./types";

/** In-memory job store for phases 1–4 (no Supabase yet). Phase 5 migrates to Postgres. */
const jobs = new Map<string, Job>();

export function createJob(userId: string, input: CreateJobInput): Job {
  const job: Job = {
    id: crypto.randomUUID(),
    user_id: userId,
    mode: "faceswap",
    status: "queued",
    face_source: input.faceSource,
    face_image_path: input.faceImagePath ?? null,
    avatar_id: input.avatarId ?? null,
    video_source: input.videoSource,
    source_url: input.sourceUrl ?? null,
    source_video_path: input.sourceVideoPath ?? null,
    trending_id: input.trendingId ?? null,
    provider: "pixverse",
    provider_job_id: null,
    resolution: "720p",
    duration_seconds: null,
    output_path: null,
    watermarked: input.watermarked ?? true,
    cost_estimate_cents: null,
    retries: 0,
    error: null,
    created_at: new Date().toISOString(),
    completed_at: null,
  };
  jobs.set(job.id, job);
  return job;
}

export function getJob(id: string): Job | undefined {
  return jobs.get(id);
}

export function updateJob(id: string, patch: Partial<Job>): Job | undefined {
  const existing = jobs.get(id);
  if (!existing) return undefined;
  const updated = { ...existing, ...patch };
  jobs.set(id, updated);
  return updated;
}

export function listJobs(userId: string): Job[] {
  return [...jobs.values()]
    .filter((j) => j.user_id === userId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}
