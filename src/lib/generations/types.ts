export type GenerationTool =
  | "faceswap"
  | "style_variation"
  | "image_gen"
  | "image_edit"
  | "enhancer"
  | "angles";

export type GenerationStatus = "processing" | "completed" | "failed";

export interface Generation {
  id: string;
  user_id: string;
  tool: GenerationTool;
  status: GenerationStatus;
  prompt: string | null;
  output_url: string | null;
  thumbnail_url: string | null;
  metadata: Record<string, unknown> | null;
  is_public: boolean;
  created_at: string;
}

export interface CreateGenerationInput {
  tool: GenerationTool;
  status?: GenerationStatus;
  prompt?: string;
  outputUrl?: string;
  thumbnailUrl?: string;
  metadata?: Record<string, unknown>;
  isPublic?: boolean;
}

export const TOOL_LABELS: Record<GenerationTool, string> = {
  faceswap: "Face Swap",
  style_variation: "Style Variations",
  image_gen: "Image Generation",
  image_edit: "Image Editing",
  enhancer: "Enhancer",
  angles: "Angles",
};
