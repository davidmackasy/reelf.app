import { getUserId } from "@/lib/auth/get-user-id";
import { createGeneration, updateGeneration } from "@/lib/generations/store";
import type { CreateGenerationInput, GenerationTool } from "@/lib/generations/types";

/** Record a generation for any studio tool. Call from server routes / job processor only. */
export async function recordGeneration(
  input: CreateGenerationInput & { userId?: string },
): Promise<string> {
  const userId = input.userId ?? (await getUserId());
  const { userId: _, ...rest } = input;
  const gen = createGeneration(userId, rest);
  return gen.id;
}

export async function completeGeneration(
  id: string,
  outputUrl: string,
  patch?: { thumbnailUrl?: string; metadata?: Record<string, unknown> },
): Promise<void> {
  updateGeneration(id, {
    status: "completed",
    output_url: outputUrl,
    thumbnail_url: patch?.thumbnailUrl ?? outputUrl,
    metadata: patch?.metadata ?? null,
  });
}

export async function failGeneration(id: string, error: string): Promise<void> {
  updateGeneration(id, {
    status: "failed",
    metadata: { error },
  });
}

/** Face swap job completed — additive hook in processor, not in HomeTool. */
export async function recordFaceSwapGeneration(
  userId: string,
  outputUrl: string,
  jobId: string,
): Promise<void> {
  createGeneration(userId, {
    tool: "faceswap" as GenerationTool,
    status: "completed",
    outputUrl,
    thumbnailUrl: outputUrl,
    metadata: { jobId },
  });
}
