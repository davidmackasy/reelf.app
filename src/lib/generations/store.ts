import type { CreateGenerationInput, Generation } from "./types";

/** In-memory store until Supabase phase. RLS off; scoped by user_id. */
const generations = new Map<string, Generation>();

export function createGeneration(
  userId: string,
  input: CreateGenerationInput,
): Generation {
  const gen: Generation = {
    id: crypto.randomUUID(),
    user_id: userId,
    tool: input.tool,
    status: input.status ?? (input.outputUrl ? "completed" : "processing"),
    prompt: input.prompt ?? null,
    output_url: input.outputUrl ?? null,
    thumbnail_url: input.thumbnailUrl ?? input.outputUrl ?? null,
    metadata: input.metadata ?? null,
    is_public: input.isPublic ?? false,
    created_at: new Date().toISOString(),
  };
  generations.set(gen.id, gen);
  return gen;
}

export function updateGeneration(
  id: string,
  patch: Partial<Generation>,
): Generation | undefined {
  const existing = generations.get(id);
  if (!existing) return undefined;
  const updated = { ...existing, ...patch };
  generations.set(id, updated);
  return updated;
}

export function getGeneration(id: string): Generation | undefined {
  return generations.get(id);
}

export function listGenerations(userId: string): Generation[] {
  return [...generations.values()]
    .filter((g) => g.user_id === userId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}
