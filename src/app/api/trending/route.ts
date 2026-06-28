import { NextResponse } from "next/server";

/** Curated trending shelf — phase 4 uses static seed; admin UI later */
const TRENDING = [
  {
    id: "trend-1",
    title: "Dance challenge",
    thumbnailUrl:
      "https://v3b.fal.media/files/b/lion/k_RpEIZ4YZtwZklzXz7Gb_output.mp4",
    videoPath:
      "https://v3b.fal.media/files/b/lion/k_RpEIZ4YZtwZklzXz7Gb_output.mp4",
  },
];

export async function GET() {
  return NextResponse.json({ videos: TRENDING });
}
