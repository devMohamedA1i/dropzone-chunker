# ts-dropzone-chunker

Drag-and-drop uploader with resumable chunk planning, per-chunk SHA-256 hashing, acceptance rules, and progress indicators.

Built in TypeScript for React and local-first web applications—lightweight, strictly typed, and verified with Vitest.

## Problem

Large browser uploads need chunk boundaries and integrity data before transfer. This package slices a Blob into chunks, hashes each chunk, checks accepted types, and uploads sequentially with progress.

## Quickstart

1. Install:

```bash
npm install
```

2. Render the dropzone:

```tsx
import { DropzoneChunker } from 'ts-dropzone-chunker';

<DropzoneChunker accept={['.png', '.pdf']} onUpload={async (chunk) => upload(chunk)} />
```

3. Run checks:

```bash
npm run lint && npm test && npm run build
```

## Architecture

`chunkBlob` slices by byte range and hashes each slice with Web Crypto SHA-256 (with a non-cryptographic FNV fallback outside secure contexts). `uploadChunks` awaits each uploader in order and reports loaded bytes. The React component validates dropped or selected files and shows percentage progress.

## Usage

```ts
import { chunkBlob } from 'ts-dropzone-chunker';

const chunks = await chunkBlob(file, 1024 * 1024);
for (const chunk of chunks) console.log(chunk.index, chunk.sha256);
```

Exports are `DropzoneChunker`, `chunkBlob`, `uploadChunks`, `sha256Hex`, and `isAcceptedFile`.

## License

Apache-2.0. See [LICENSE](LICENSE).
