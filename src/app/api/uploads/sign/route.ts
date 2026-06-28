import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getUploadSignedUrl, isR2Configured } from "@/lib/storage/r2";

const signSchema = z.object({
  filename: z.string().min(1),
  contentType: z.string().min(1),
  kind: z.enum(["photo", "video"]),
});

export async function POST(req: NextRequest) {
  if (!isR2Configured()) {
    return NextResponse.json(
      { error: "Storage not configured — use direct URLs in dev" },
      { status: 503 },
    );
  }

  const body = await req.json();
  const parsed = signSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const ext = parsed.data.kind === "photo" ? "jpg" : "mp4";
  const key = `uploads/${crypto.randomUUID()}.${ext}`;

  try {
    const uploadUrl = await getUploadSignedUrl(key, parsed.data.contentType);
    return NextResponse.json({ uploadUrl, key });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Sign failed" },
      { status: 500 },
    );
  }
}
