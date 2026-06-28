#!/usr/bin/env tsx
/**
 * Generate original style-preset tile images via Nano Banana Pro (text-to-image).
 * Usage: npm run generate:style-tiles
 * Requires: FAL_KEY in .env.local
 */

import { readFileSync, existsSync, mkdirSync, writeFileSync } from "fs";
import { resolve, join } from "path";
import {
  AVATAR_GLOBAL_SUFFIX,
  AVATAR_NEGATIVE_PROMPT,
  AVATAR_STYLE_PRESETS,
} from "../src/lib/providers/avatar/presets";
import type { AvatarStyle } from "../src/lib/providers/avatar/types";

const MODEL_ID = "fal-ai/nano-banana-pro";

/** Distinct subjects — original people, not copied from any reference. */
const TILE_SUBJECTS: Record<AvatarStyle, string> = {
  iphone_selfie:
    "A young East Asian woman in her mid-20s with shoulder-length straight dark hair, minimal natural makeup, wearing a soft cream knit sweater.",
  iphone_photo:
    "A Latino man in his early 30s with short curly dark hair, light stubble, wearing a casual olive green henley shirt.",
  studio:
    "A Black woman in her late 20s with natural coily hair pulled back softly, wearing a tailored navy blazer over a white top.",
  none:
    "A white man in his mid-30s with sandy brown hair, clean-shaven, wearing a simple gray crew-neck t-shirt.",
};

function loadEnvLocal() {
  const envPath = resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, "utf-8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

function composeTilePrompt(style: AvatarStyle): string {
  const preset = AVATAR_STYLE_PRESETS[style];
  return [
    TILE_SUBJECTS[style],
    preset.modifier,
    AVATAR_GLOBAL_SUFFIX,
    "Polished, professional quality suitable as a product UI style preview tile.",
    `Avoid: ${AVATAR_NEGATIVE_PROMPT}`,
  ].join(" ");
}

async function generateTile(style: AvatarStyle, falKey: string): Promise<string> {
  const prompt = composeTilePrompt(style);
  console.log(`\n[${style}] Generating…`);
  console.log(`  Subject: ${TILE_SUBJECTS[style].slice(0, 60)}…`);

  const res = await fetch(`https://fal.run/${MODEL_ID}`, {
    method: "POST",
    headers: {
      Authorization: `Key ${falKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt,
      aspect_ratio: "9:16",
      resolution: "2K",
      num_images: 1,
      output_format: "jpeg",
    }),
  });

  if (!res.ok) {
    throw new Error(`fal.ai error ${res.status}: ${await res.text()}`);
  }

  const data = (await res.json()) as { images: { url: string }[] };
  return data.images[0].url;
}

async function downloadToFile(url: string, filePath: string): Promise<void> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download failed: ${res.status}`);
  writeFileSync(filePath, Buffer.from(await res.arrayBuffer()));
}

async function main() {
  loadEnvLocal();
  const falKey = process.env.FAL_KEY;
  if (!falKey) {
    console.error("FAL_KEY is not set in .env.local");
    process.exit(1);
  }

  const outDir = join(process.cwd(), "public", "avatars", "presets");
  mkdirSync(outDir, { recursive: true });

  const styles: AvatarStyle[] = ["iphone_selfie", "iphone_photo", "studio", "none"];
  const fileMap: Record<AvatarStyle, string> = {
    iphone_selfie: "iphone-selfie.jpg",
    iphone_photo: "iphone-photo.jpg",
    studio: "studio.jpg",
    none: "none.jpg",
  };

  console.log("Reelf — Generate style preset tiles (original, no reference photos)");

  for (const style of styles) {
    const url = await generateTile(style, falKey);
    const dest = join(outDir, fileMap[style]);
    await downloadToFile(url, dest);
    console.log(`  Saved → public/avatars/presets/${fileMap[style]}`);
  }

  console.log("\nDone. Four original preset tiles saved.");
}

main().catch((err) => {
  console.error("FAILED:", err instanceof Error ? err.message : err);
  process.exit(1);
});
