import { getUserId } from "@/lib/auth/get-user-id";
import { createGeneration, listGenerations } from "@/lib/generations/store";
import type { CreateGenerationInput } from "@/lib/generations/types";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const createSchema = z.object({
  tool: z.enum([
    "faceswap",
    "style_variation",
    "image_gen",
    "image_edit",
    "enhancer",
    "angles",
  ]),
  status: z.enum(["processing", "completed", "failed"]).optional(),
  prompt: z.string().optional(),
  outputUrl: z.string().url().optional(),
  thumbnailUrl: z.string().url().optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
  isPublic: z.boolean().optional(),
});

export async function GET() {
  const userId = await getUserId();
  return NextResponse.json({ generations: listGenerations(userId) });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const userId = await getUserId();
  const gen = createGeneration(userId, parsed.data as CreateGenerationInput);
  return NextResponse.json({ generation: gen });
}
