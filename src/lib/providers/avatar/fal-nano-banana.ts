import type { AvatarInput, AvatarProvider, AvatarResult } from "./types";
import { composeAvatarPrompt } from "./presets";
import { loadPresetReferenceDataUri } from "./reference-image";
import { editImage } from "@/lib/ai/nano-banana";

export class FalNanoBananaProvider implements AvatarProvider {
  name = "nano-banana-pro";

  async generate(input: AvatarInput): Promise<AvatarResult> {
    const prompt = composeAvatarPrompt(input.prompt, input.style);
    const styleReference = loadPresetReferenceDataUri(input.style);

    const result = await editImage({
      prompt,
      imageUrls: [styleReference],
      aspectRatio: "9:16",
      resolution: "2K",
      outputFormat: "jpeg",
    });

    return {
      id: crypto.randomUUID(),
      imageUrl: result.url,
    };
  }
}

export function createAvatarProvider(): AvatarProvider {
  return new FalNanoBananaProvider();
}
