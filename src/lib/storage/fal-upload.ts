import { getFalKey } from "@/lib/env/server";

/** Upload bytes to fal CDN — returns a public https URL providers can fetch. */
export async function uploadToFalStorage(
  data: Buffer,
  contentType: string,
  fileName: string,
): Promise<string> {
  const form = new FormData();
  form.append(
    "file",
    new Blob([new Uint8Array(data)], { type: contentType }),
    fileName,
  );

  const res = await fetch("https://fal.run/storage/upload", {
    method: "POST",
    headers: { Authorization: `Key ${getFalKey()}` },
    body: form,
  });

  if (!res.ok) {
    throw new Error(`fal storage upload failed: ${res.status} ${await res.text()}`);
  }

  const json = (await res.json()) as { url?: string };
  if (!json.url?.startsWith("https://")) {
    throw new Error("fal storage upload did not return a public URL");
  }
  return json.url;
}
