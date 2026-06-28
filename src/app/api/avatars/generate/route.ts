import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAvatarProvider } from "@/lib/providers/avatar/fal-nano-banana";

const schema = z.object({
  prompt: z.string().min(10).max(1000),
  style: z.enum(["iphone_selfie", "iphone_photo", "studio", "none"]),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const provider = createAvatarProvider();
    const result = await provider.generate(parsed.data);
    return NextResponse.json({ id: result.id, imageUrl: result.imageUrl });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Generation failed" },
      { status: 500 },
    );
  }
}
