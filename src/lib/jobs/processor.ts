import { createFaceSwapProvider } from "@/lib/providers/face-swap/fal-pixverse";
import { getJob, updateJob } from "@/lib/jobs/store";
import { resolveJobMediaUrls } from "@/lib/jobs/resolve-media-urls";
import { applyWatermark } from "@/lib/video/watermark";
import { isR2Configured, uploadFromUrl } from "@/lib/storage/r2";
import { recordFaceSwapGeneration } from "@/lib/generations/record";

export async function processFaceSwapJobById(jobId: string): Promise<string> {
  const job = getJob(jobId);
  if (!job) throw new Error(`Job ${jobId} not found`);

  const { faceUrl, videoUrl } = await resolveJobMediaUrls(jobId);

  updateJob(jobId, { status: "processing" });
  const provider = createFaceSwapProvider();
  const swapResult = await provider.run({
    imageUrl: faceUrl,
    videoUrl,
    resolution: "720p",
    mode: "person",
  });
  updateJob(jobId, { provider_job_id: swapResult.requestId });

  let outputUrl = swapResult.videoUrl;
  if (job.watermarked) {
    updateJob(jobId, { status: "watermarking" });
    outputUrl = await applyWatermark(swapResult.videoUrl, `jobs/${jobId}/output.mp4`);
  }

  let outputPath = outputUrl;
  if (isR2Configured() && outputUrl.startsWith("http")) {
    outputPath = `jobs/${jobId}/output.mp4`;
    await uploadFromUrl(outputPath, outputUrl);
  }

  updateJob(jobId, {
    status: "done",
    output_path: outputPath,
    completed_at: new Date().toISOString(),
  });

  await recordFaceSwapGeneration(job.user_id, outputUrl, jobId);

  return outputUrl;
}
