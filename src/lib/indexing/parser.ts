export interface Chunk {
  content: string;
  lines: [number, number];
}

export function chunkFile(content: string, maxChunkSize: number = 1000): Chunk[] {
  const lines = content.split("\n");
  const chunks: Chunk[] = [];
  let currentChunk: string[] = [];
  let startLine = 1;

  for (let i = 0; i < lines.length; i++) {
    currentChunk.push(lines[i]);

    if (currentChunk.join("\n").length > maxChunkSize || i === lines.length - 1) {
      chunks.push({
        content: currentChunk.join("\n"),
        lines: [startLine, i + 1],
      });
      currentChunk = [];
      startLine = i + 2;
    }
  }

  return chunks;
}
