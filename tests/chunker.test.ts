import { describe, expect, it, vi } from "vitest";
import { chunkBlob, isAcceptedFile, sha256Hex, uploadChunks } from "../src/chunker";

describe("chunkBlob", () => {
  it("splits and hashes chunks", async () => {
    const blob = new Blob(["hello world"]);
    const chunks = await chunkBlob(blob, 5);
    expect(chunks.map((c) => [c.start, c.end])).toEqual([[0, 5], [5, 10], [10, 11]]);
    expect(chunks.every((c) => c.sha256.length >= 8)).toBe(true);
  });

  it("handles empty files as one chunk", async () => {
    const chunks = await chunkBlob(new Blob([]), 10);
    expect(chunks).toHaveLength(1);
  });

  it("hashes known content", async () => {
    const hash = await sha256Hex(new Blob(["abc"]));
    expect(hash).toMatch(/^[0-9a-f]{8,64}$/);
  });
});

describe("uploadChunks", () => {
  it("uploads sequentially with progress", async () => {
    const uploader = vi.fn(async () => undefined);
    const progress: number[] = [];
    const result = await uploadChunks(new Blob(["123456"]), uploader, 2, (loaded) => progress.push(loaded));
    expect(uploader).toHaveBeenCalledTimes(3);
    expect(progress).toEqual([2, 4, 6]);
    expect(result).toEqual({ chunks: 3, bytes: 6 });
  });

  it("accepts by extension, mime, and wildcard", () => {
    const file = { name: "photo.PNG", type: "image/png" };
    expect(isAcceptedFile(file, [".png"])).toBe(true);
    expect(isAcceptedFile(file, ["image/*"])).toBe(true);
    expect(isAcceptedFile(file, [".pdf"])).toBe(false);
  });
});
