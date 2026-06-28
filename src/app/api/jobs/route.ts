import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getUserId } from "@/lib/auth/get-user-id";
import { createJob, listJobs } from "@/lib/jobs/store";
import { enqueueJob } from "@/lib/inngest/client";
import { isHttpsMediaUrl } from "@/lib/media/validate-url";

const httpsUrl = z
  .string()
  .url()
  .refine((u) => u.startsWith("https://"), {
    message: "Must be a public https:// URL",
  });

const createSchema = z.object({
  faceSource: z.enum(["upload", "avatar"]),
  /** Public https URL for the face — required for both upload and generated avatar. */
  faceImageUrl: httpsUrl,
  avatarId: z.string().uuid().optional(),
  videoSource: z.enum(["upload", "url", "trending"]),
  sourceVideoUrl: httpsUrl.optional(),
  sourceUrl: httpsUrl.optional(),
  trendingId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const {
    faceSource,
    faceImageUrl,
    avatarId,
    videoSource,
    sourceVideoUrl,
    sourceUrl,
    trendingId,
  } = parsed.data;

  if (faceSource === "avatar" && !avatarId) {
    return NextResponse.json({ error: "avatarId required for avatar" }, { status: 400 });
  }
  if (videoSource === "upload" && !sourceVideoUrl) {
    return NextResponse.json({ error: "sourceVideoUrl required for upload" }, { status: 400 });
  }
  if (videoSource === "url" && !sourceUrl) {
    return NextResponse.json({ error: "sourceUrl required for url" }, { status: 400 });
  }
  if (videoSource === "trending" && !trendingId) {
    return NextResponse.json({ error: "trendingId required for trending" }, { status: 400 });
  }
  if (videoSource === "trending" && !sourceVideoUrl) {
    return NextResponse.json({ error: "sourceVideoUrl required for trending" }, { status: 400 });
  }

  if (!isHttpsMediaUrl(faceImageUrl)) {
    return NextResponse.json({ error: "Face image URL is missing or invalid" }, { status: 400 });
  }

  const userId = await getUserId();
  const job = createJob(userId, {
    faceSource,
    faceImagePath: faceImageUrl,
    avatarId,
    videoSource,
    sourceVideoPath: sourceVideoUrl,
    sourceUrl,
    trendingId,
    watermarked: true,
  });

  enqueueJob(job.id).catch(console.error);

  return NextResponse.json({ jobId: job.id, status: job.status });
}

export async function GET() {
  const userId = await getUserId();
  const jobs = listJobs(userId);
  return NextResponse.json({ jobs });
}
