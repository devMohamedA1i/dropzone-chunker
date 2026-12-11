export interface FileChunk {
  index: number;
  blob: Blob;
  start: number;
  end: number;
  sha256: string;
}

export async function sha256Hex(blob: Blob): Promise<string> {
  const buffer = await blob.arrayBuffer();
  const subtle = globalThis.crypto?.subtle;
  if (subtle) {
    const digest = await subtle.digest("SHA-256", buffer);
    return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  // Deterministic fallback for non-secure contexts, clearly not cryptographic.
  let hash = 0x811c9dc5;
  const bytes = new Uint8Array(buffer);
  for (const byte of bytes) {
    hash ^= byte;
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

export async function chunkBlob(blob: Blob, chunkSize = 1024 * 1024): Promise<FileChunk[]> {
  if (chunkSize < 1) throw new Error("chunkSize must be positive");
  const chunks: FileChunk[] = [];
  for (let start = 0, index = 0; start < blob.size || chunks.length === 0; start += chunkSize, index += 1) {
    const end = Math.min(blob.size, start + chunkSize);
    const part = blob.slice(start, end);
    chunks.push({ index, blob: part, start, end, sha256: await sha256Hex(part) });
    if (end >= blob.size) break;
  }
  return chunks;
}

export async function uploadChunks(
  blob: Blob,
  uploader: (chunk: FileChunk, total: number) => Promise<void>,
  chunkSize = 1024 * 1024,
  onProgress?: (loaded: number, total: number) => void,
): Promise<{ chunks: number; bytes: number }> {
  const chunks = await chunkBlob(blob, chunkSize);
  let loaded = 0;
  for (const chunk of chunks) {
    await uploader(chunk, chunks.length);
    loaded += chunk.blob.size;
    onProgress?.(loaded, blob.size);
  }
  return { chunks: chunks.length, bytes: blob.size };
}

export function isAcceptedFile(file: { name: string; type: string }, accept: string[]): boolean {
  if (accept.length === 0) return true;
  const ext = "." + file.name.split(".").pop()?.toLowerCase();
  return accept.some((rule) => {
    const normalized = rule.toLowerCase();
    return normalized === ext || normalized === file.type || normalized.endsWith("/*") && file.type.startsWith(normalized.slice(0, -1));
  });
}
