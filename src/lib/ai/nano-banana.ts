import { getFalKey } from "@/lib/env/server";

export interface NanoBananaTextToImageInput {
  prompt: string;
  aspectRatio?: string;
  resolution?: "1K" | "2K" | "4K";
  outputFormat?: "jpeg" | "png" | "webp";
}

export interface NanoBananaEditInput extends NanoBananaTextToImageInput {
  imageUrls: string[];
}

export interface NanoBananaImageResult {
  url: string;
}

const TEXT_MODEL = "fal-ai/nano-banana-pro";
const EDIT_MODEL = "fal-ai/nano-banana-pro/edit";

async function callNanoBanana(
  modelId: string,
  body: Record<string, unknown>,
): Promise<NanoBananaImageResult> {
  const res = await fetch(`https://fal.run/${modelId}`, {
    method: "POST",
    headers: {
      Authorization: `Key ${getFalKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new Error(`Nano Banana failed: ${res.status} ${await res.text()}`);
  }

  const data = (await res.json()) as { images: { url: string }[] };
  return { url: data.images[0].url };
}

/** Single shared entry for all Nano Banana text-to-image calls. */
export async function generateImage(
  input: NanoBananaTextToImageInput,
): Promise<NanoBananaImageResult> {
  return callNanoBanana(TEXT_MODEL, {
    prompt: input.prompt,
    aspect_ratio: input.aspectRatio ?? "1:1",
    resolution: input.resolution ?? "2K",
    num_images: 1,
    output_format: input.outputFormat ?? "jpeg",
  });
}

/** Single shared entry for all Nano Banana edit / style-reference calls. */
export async function editImage(
  input: NanoBananaEditInput,
): Promise<NanoBananaImageResult> {
  return callNanoBanana(EDIT_MODEL, {
    prompt: input.prompt,
    image_urls: input.imageUrls,
    aspect_ratio: input.aspectRatio ?? "9:16",
    resolution: input.resolution ?? "2K",
    num_images: 1,
    output_format: input.outputFormat ?? "jpeg",
  });
}
