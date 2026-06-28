import type { AvatarStyle } from "./types";

/** Backend-only — never sent to the client or shown in UI. */
export const AVATAR_GLOBAL_SUFFIX =
  "Single person, one face, front-facing and looking directly into the camera. Full face clearly visible, evenly lit, sharp focus on the face, centered. Photorealistic with natural skin texture. Vertical 9:16 portrait (1080x1920), head-and-shoulders to upper-body framing. The face must be unobstructed so it can be used as a clean face reference.";

/** Backend-only negative / avoid list — appended to every preset prompt. */
export const AVATAR_NEGATIVE_PROMPT =
  "side profile, face turned away, looking away from camera, downward or extreme angles, tiny/distant face, sunglasses or anything covering the face, hands over face, motion blur, multiple people, busy distracting background, text, watermark, logos, heavy filters";

const STYLE_REFERENCE_INSTRUCTION =
  "Use the provided style reference image only to match camera angle, framing, lighting quality, and overall aesthetic. Create an entirely new person matching the user's description — do not copy the reference person's identity.";

interface AvatarStylePreset {
  label: string;
  /** Path under public/ — used for UI tiles and server-side reference loading. */
  referenceImage: string;
  modifier: string;
}

/** Backend-only preset modifiers. */
export const AVATAR_STYLE_PRESETS: Record<AvatarStyle, AvatarStylePreset> = {
  iphone_selfie: {
    label: "iPhone selfie",
    referenceImage: "avatars/presets/iphone-selfie.jpg",
    modifier:
      "An authentic front-facing selfie taken at arm's length on an iPhone front camera. The person holds the phone and looks straight into the lens with a relaxed, natural expression, making eye contact. Casual everyday setting, soft natural light, candid UGC aesthetic — real and slightly imperfect, like a selfie posted to TikTok or Instagram.",
  },
  iphone_photo: {
    label: "iPhone photo",
    referenceImage: "avatars/presets/iphone-photo.jpg",
    modifier:
      "A casual candid photo taken by a friend on an iPhone (not a selfie). Natural everyday environment, soft natural lighting, authentic UGC look like a real social-media post. The person faces the camera with a relaxed expression.",
  },
  studio: {
    label: "Studio portrait",
    referenceImage: "avatars/presets/studio.jpg",
    modifier:
      "A clean, professional studio portrait. Soft flattering studio lighting, smooth neutral seamless background, polished and sharp. The person faces the camera directly with a confident, friendly expression.",
  },
  none: {
    label: "No style",
    referenceImage: "avatars/presets/none.jpg",
    modifier:
      "A simple, natural, photorealistic portrait, no particular stylization. Even neutral lighting, plain uncluttered background. The person faces the camera directly. Let the user's description drive the look; keep it clean and realistic.",
  },
};

/** Compose the full server-side prompt for Nano Banana Pro. */
export function composeAvatarPrompt(userPrompt: string, style: AvatarStyle): string {
  const preset = AVATAR_STYLE_PRESETS[style];
  return [
    userPrompt.trim(),
    preset.modifier,
    AVATAR_GLOBAL_SUFFIX,
    STYLE_REFERENCE_INSTRUCTION,
    `Avoid: ${AVATAR_NEGATIVE_PROMPT}`,
  ].join(" ");
}

export function getPresetReferencePublicPath(style: AvatarStyle): string {
  return AVATAR_STYLE_PRESETS[style].referenceImage;
}
