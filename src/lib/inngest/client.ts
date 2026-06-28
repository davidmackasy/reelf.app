import { Inngest } from "inngest";
import { getJob, updateJob } from "@/lib/jobs/store";
import { processFaceSwapJobById } from "@/lib/jobs/processor";
import { nextStatusForVideoSource } from "@/lib/jobs/types";

export const inngest = new Inngest({ id: "reelf" });

export const processFaceSwapJob = inngest.createFunction(
  { id: "process-face-swap-job", retries: 1 },
  { event: "reelf/job.created" },
  async ({ event, step }) => {
    const { jobId } = event.data as { jobId: string };
    const outputUrl = await step.run("process", () => processFaceSwapJobById(jobId));
    return { jobId, outputUrl };
  },
);

export const functions = [processFaceSwapJob];

export async function enqueueJob(jobId: string): Promise<void> {
  const job = getJob(jobId);
  if (!job) return;

  const next = nextStatusForVideoSource(job.status, job.video_source);
  if (next) updateJob(jobId, { status: next });

  if (process.env.INNGEST_EVENT_KEY) {
    await inngest.send({ name: "reelf/job.created", data: { jobId } });
    return;
  }

  runJobInline(jobId).catch(console.error);
}

async function runJobInline(jobId: string): Promise<void> {
  try {
    await processFaceSwapJobById(jobId);
  } catch (err) {
    const job = getJob(jobId);
    const retries = (job?.retries ?? 0) + 1;
    updateJob(jobId, {
      status: "failed",
      error: err instanceof Error ? err.message : "Unknown error",
      retries,
    });

    if (retries <= 1) {
      updateJob(jobId, { status: "queued", error: null, retries });
      await runJobInline(jobId);
    }
  }
}
