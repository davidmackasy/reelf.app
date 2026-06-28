import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { resolveVideoUrl } from "@/lib/video/downloader";

const schema = z.object({ url: z.string().url() });

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
  }

  const result = await resolveVideoUrl(parsed.data.url);
  if (!result.valid) {
    return NextResponse.json({ error: result.error, valid: false }, { status: 422 });
  }

  return NextResponse.json({
    valid: true,
    thumbnail: result.thumbnail,
    durationSeconds: result.durationSeconds,
  });
}
