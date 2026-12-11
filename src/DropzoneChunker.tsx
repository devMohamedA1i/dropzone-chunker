import React, { useRef, useState } from "react";
import { isAcceptedFile, uploadChunks, type FileChunk } from "./chunker.js";

export function DropzoneChunker({
  accept = [],
  chunkSize = 1024 * 1024,
  onUpload,
}: {
  accept?: string[];
  chunkSize?: number;
  onUpload: (chunk: FileChunk, total: number) => Promise<void>;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("");

  async function handleFile(file: File) {
    if (!isAcceptedFile(file, accept)) {
      setMessage(`Rejected ${file.name}: type not accepted`);
      return;
    }
    setProgress(0);
    const result = await uploadChunks(file, onUpload, chunkSize, (loaded, total) => {
      setProgress(total === 0 ? 100 : Math.round((loaded / total) * 100));
    });
    setMessage(`Uploaded ${result.chunks} chunks (${result.bytes} bytes)`);
  }

  return (
    <div
      onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        const file = event.dataTransfer.files[0];
        if (file) void handleFile(file);
      }}
      style={{ border: dragging ? "2px dashed blue" : "2px dashed gray", padding: 16 }}
    >
      <button type="button" onClick={() => inputRef.current?.click()}>Choose file</button>
      <input
        ref={inputRef}
        type="file"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void handleFile(file);
        }}
      />
      <div>{progress > 0 ? `${progress}%` : "Drop a file here"}</div>
      {message ? <div role="status">{message}</div> : null}
    </div>
  );
}
