/**
 * Server-only environment access.
 * Import this module ONLY from API routes, server actions, Inngest functions,
 * or scripts — never from client components ("use client").
 */

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not set. Add it to .env.local (never commit secrets).`);
  }
  return value;
}

function optionalEnv(name: string): string | undefined {
  return process.env[name];
}

/** fal.ai — Pixverse Swap + Nano Banana Pro */
export function getFalKey(): string {
  return requireEnv("FAL_KEY");
}

export function getR2Config() {
  return {
    accountId: optionalEnv("R2_ACCOUNT_ID"),
    accessKeyId: optionalEnv("R2_ACCESS_KEY_ID"),
    secretAccessKey: optionalEnv("R2_SECRET_ACCESS_KEY"),
    bucketName: optionalEnv("R2_BUCKET_NAME") ?? "reelf-videos",
    publicUrl: optionalEnv("R2_PUBLIC_URL"),
  };
}

export function isR2Configured(): boolean {
  const c = getR2Config();
  return !!(c.accountId && c.accessKeyId && c.secretAccessKey);
}
