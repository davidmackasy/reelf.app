#!/usr/bin/env tsx
/**
 * Phase 1 — Prove the engine.
 * Hardcoded face + video URLs → Pixverse (fal) → poll → output URL.
 *
 * Usage: npm run prove:swap
 * Requires: FAL_KEY in .env.local (or env)
 */

import { readFileSync, existsSync } from "fs";
import { resolve } from "path";
import { createFaceSwapProvider } from "../src/lib/providers/face-swap/fal-pixverse";

function loadEnvLocal() {
  const envPath = resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return;
  const content = readFileSync(envPath, "utf-8");
  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

async function main() {
  loadEnvLocal();

  const faceUrl =
    process.env.PROOF_FACE_URL ??
    "https://v3b.fal.media/files/b/elephant/Lu7lo2dpxVPD-NrNZzx42_56dc797a1f764c98a4f075a8c0332bf0.jpg";
  const videoUrl =
    process.env.PROOF_VIDEO_URL ??
    "https://v3b.fal.media/files/b/lion/k_RpEIZ4YZtwZklzXz7Gb_output.mp4";

  console.log("Reelf — Phase 1: Prove Pixverse Swap");
  console.log("------------------------------------");
  console.log(`Face:  ${faceUrl}`);
  console.log(`Video: ${videoUrl}`);
  console.log("");

  const provider = createFaceSwapProvider();
  const start = Date.now();

  try {
    const result = await provider.run({ imageUrl: faceUrl, videoUrl });
    const elapsed = ((Date.now() - start) / 1000).toFixed(1);

    console.log("");
    console.log("SUCCESS");
    console.log(`Request ID: ${result.requestId}`);
    console.log(`Output URL: ${result.videoUrl}`);
    console.log(`Elapsed:    ${elapsed}s`);
  } catch (err) {
    console.error("");
    console.error("FAILED:", err instanceof Error ? err.message : err);
    process.exit(1);
  }
}

main();
