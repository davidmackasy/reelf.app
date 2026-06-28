import { readFileSync } from "fs";
import { join } from "path";
import type { AvatarStyle } from "./types";
import { getPresetReferencePublicPath } from "./presets";

/** Load a preset tile image as a data URI for fal.ai (works without public hosting). */
export function loadPresetReferenceDataUri(style: AvatarStyle): string {
  const relativePath = getPresetReferencePublicPath(style);
  const filePath = join(process.cwd(), "public", relativePath);
  const buffer = readFileSync(filePath);
  const ext = relativePath.endsWith(".png") ? "png" : "jpeg";
  return `data:image/${ext};base64,${buffer.toString("base64")}`;
}
