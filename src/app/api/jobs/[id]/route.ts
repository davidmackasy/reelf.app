import { NextRequest, NextResponse } from "next/server";
import { getJob } from "@/lib/jobs/store";
import { getPublicUrl, isR2Configured } from "@/lib/storage/r2";
import { JOB_STATUS_LABELS } from "@/lib/jobs/types";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const job = getJob(id);

  if (!job) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }

  let outputUrl: string | null = null;
  if (job.status === "done" && job.output_path) {
    if (job.output_path.startsWith("http")) {
      outputUrl = job.output_path;
    } else if (isR2Configured()) {
      outputUrl = await getPublicUrl(job.output_path);
    } else {
      outputUrl = job.output_path;
    }
  }

  return NextResponse.json({
    ...job,
    statusLabel: JOB_STATUS_LABELS[job.status],
    outputUrl,
  });
}
