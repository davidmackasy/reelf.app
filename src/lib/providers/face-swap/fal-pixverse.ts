import type {
  FaceSwapInput,
  FaceSwapProvider,
  FaceSwapResult,
} from "./types";
import { getFalKey } from "@/lib/env/server";
import { assertHttpsMediaUrl, logSwapPayload } from "@/lib/media/validate-url";

const FAL_QUEUE_BASE = "https://queue.fal.run";
const FAL_STATUS_BASE = "https://queue.fal.run";
const MODEL_ID = "fal-ai/pixverse/swap";

interface FalQueueResponse {
  request_id: string;
  status_url?: string;
  response_url?: string;
}

interface FalStatusResponse {
  status: "IN_QUEUE" | "IN_PROGRESS" | "COMPLETED" | "FAILED";
  response_url?: string;
  error?: string;
}

interface FalResultResponse {
  video: {
    url: string;
    content_type?: string;
    file_name?: string;
  };
}

async function falFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {
    Authorization: `Key ${getFalKey()}`,
  };
  if (init?.method !== "GET") {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(url, {
    ...init,
    headers: { ...headers, ...(init?.headers as Record<string, string>) },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`fal.ai error ${res.status}: ${body}`);
  }

  return res.json() as Promise<T>;
}

function statusUrl(submit: FalQueueResponse): string {
  return (
    submit.status_url ??
    `${FAL_STATUS_BASE}/${MODEL_ID}/requests/${submit.request_id}/status`
  );
}

function resultUrl(submit: FalQueueResponse): string {
  return (
    submit.response_url ??
    `${FAL_STATUS_BASE}/${MODEL_ID}/requests/${submit.request_id}`
  );
}

export class FalPixverseProvider implements FaceSwapProvider {
  name = "pixverse";

  async submit(input: FaceSwapInput): Promise<FalQueueResponse> {
    assertHttpsMediaUrl(input.imageUrl, "Face image URL");
    assertHttpsMediaUrl(input.videoUrl, "Video URL");

    const payload = {
      image_url: input.imageUrl.trim(),
      video_url: input.videoUrl.trim(),
      resolution: input.resolution ?? "720p",
      mode: input.mode ?? "person",
    };

    logSwapPayload(payload.image_url, payload.video_url);

    return falFetch<FalQueueResponse>(`${FAL_QUEUE_BASE}/${MODEL_ID}`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async poll(submit: FalQueueResponse): Promise<FaceSwapResult> {
    const requestId = submit.request_id;
    const maxAttempts = 120;
    const intervalMs = 5000;
    const pollStatusUrl = `${statusUrl(submit)}?logs=0`;
    const pollResultUrl = resultUrl(submit);

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const status = await falFetch<FalStatusResponse>(pollStatusUrl, {
        method: "GET",
      });

      if (status.status === "COMPLETED") {
        const result = await falFetch<FalResultResponse>(pollResultUrl, {
          method: "GET",
        });
        return {
          videoUrl: result.video.url,
          requestId,
        };
      }

      if (status.status === "FAILED") {
        throw new Error(status.error ?? "Pixverse swap failed");
      }

      await sleep(intervalMs);
    }

    throw new Error(`Pixverse swap timed out after ${maxAttempts} attempts`);
  }

  async run(input: FaceSwapInput): Promise<FaceSwapResult> {
    const submit = await this.submit(input);
    console.log(`[pixverse] submitted request_id=${submit.request_id}`);
    return this.poll(submit);
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function createFaceSwapProvider(): FaceSwapProvider {
  return new FalPixverseProvider();
}
