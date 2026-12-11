import fs from 'fs';
import { PDFParse } from 'pdf-parse';

export interface ParsedChunk {
  chunkIndex: number;
  chunkType: 'TEXT' | 'TABLE' | 'HEADING';
  pageNumber: number;
  content: string;
}

function looksLikeTableBlock(block: string): boolean {
  const lines = block
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return false;

  const structuredLines = lines.filter(
    (l) => l.includes('|') || /\s{3,}/.test(l)
  ).length;
  return structuredLines >= Math.ceil(lines.length * 0.6);
}

function looksLikeHeading(block: string): boolean {
  const trimmed = block.trim();
  return (
    trimmed.length > 0 &&
    trimmed.length <= 90 &&
    !trimmed.endsWith('.') &&
    !trimmed.includes('\n')
  );
}

function splitTextWithOverlap(
  text: string,
  pageNumber: number,
  startIndex: number,
  maxChars = 900,
  overlapChars = 150
): ParsedChunk[] {
  const chunks: ParsedChunk[] = [];
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return chunks;

  let cursor = 0;
  let idx = startIndex;

  while (cursor < clean.length) {
    let end = Math.min(cursor + maxChars, clean.length);
    if (end < clean.length) {
      const lastSpace = clean.lastIndexOf(' ', end);
      if (lastSpace > cursor + Math.floor(maxChars * 0.5)) {
        end = lastSpace;
      }
    }

    const slice = clean.slice(cursor, end).trim();
    if (slice) {
      chunks.push({
        chunkIndex: idx++,
        chunkType: 'TEXT',
        pageNumber,
        content: slice,
      });
    }

    if (end >= clean.length) break;
    cursor = Math.max(end - overlapChars, cursor + 1);
  }

  return chunks;
}

export async function parseAndChunkPdf(
  fullPath: string
): Promise<{ pageCount: number; chunks: ParsedChunk[] }> {
  const buffer = await fs.promises.readFile(fullPath);
  const parser = new PDFParse({ data: buffer });
  const { pages } = await parser.getText().finally(() => parser.destroy());

  const allChunks: ParsedChunk[] = [];
  let chunkCounter = 0;

  pages.forEach(({ num: pageNumber, text: rawPageText }) => {
    if (!rawPageText.trim()) return;

    const blocks = rawPageText
      .split(/\n{2,}/)
      .map((b) => b.trim())
      .filter(Boolean);

    for (const block of blocks) {
      if (looksLikeTableBlock(block)) {
        allChunks.push({
          chunkIndex: chunkCounter++,
          chunkType: 'TABLE',
          pageNumber,
          content: block,
        });
      } else if (looksLikeHeading(block)) {
        allChunks.push({
          chunkIndex: chunkCounter++,
          chunkType: 'HEADING',
          pageNumber,
          content: block,
        });
      } else {
        const textChunks = splitTextWithOverlap(block, pageNumber, chunkCounter);
        allChunks.push(...textChunks);
        chunkCounter += textChunks.length;
      }
    }
  });

  return {
    pageCount: pages.length || 1,
    chunks: allChunks,
  };
}