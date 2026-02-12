import { openai } from '@ai-sdk/openai';
import { embedMany, embed } from 'ai';
import { logger } from '@/lib/logger';

const EMBEDDING_MODEL = 'text-embedding-3-small';
const BATCH_SIZE = 100;

export interface DocumentChunk {
  content: string;
  metadata: {
    source_type: string;
    source_id?: string;
    title?: string;
    section?: string;
    university?: string;
    [key: string]: unknown;
  };
}

/**
 * Generate embedding for a single text.
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  const start = performance.now();

  const { embedding } = await embed({
    model: openai.embedding(EMBEDDING_MODEL),
    value: text,
  });

  const latencyMs = Math.round(performance.now() - start);
  logger.info({ latencyMs, textLength: text.length }, 'Embedding generated');

  return embedding;
}

/**
 * Generate embeddings for multiple texts in batches.
 */
export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  const allEmbeddings: number[][] = [];

  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE);
    const start = performance.now();

    const { embeddings } = await embedMany({
      model: openai.embedding(EMBEDDING_MODEL),
      values: batch,
    });

    const latencyMs = Math.round(performance.now() - start);
    logger.info(
      { latencyMs, batchSize: batch.length, batchIndex: Math.floor(i / BATCH_SIZE) },
      'Batch embeddings generated',
    );

    allEmbeddings.push(...embeddings);
  }

  return allEmbeddings;
}

/**
 * Chunk a long document into smaller pieces for embedding.
 * Uses a sliding window approach with overlap.
 */
export function chunkDocument(
  text: string,
  options: { chunkSize?: number; overlap?: number } = {},
): string[] {
  const { chunkSize = 1000, overlap = 200 } = options;
  const chunks: string[] = [];
  const paragraphs = text.split(/\n\n+/);
  let currentChunk = '';

  for (const paragraph of paragraphs) {
    if ((currentChunk + '\n\n' + paragraph).length > chunkSize && currentChunk.length > 0) {
      chunks.push(currentChunk.trim());
      // Keep overlap from the end of the current chunk
      const words = currentChunk.split(/\s+/);
      const overlapWords = words.slice(-Math.floor(overlap / 5));
      currentChunk = overlapWords.join(' ') + '\n\n' + paragraph;
    } else {
      currentChunk = currentChunk ? currentChunk + '\n\n' + paragraph : paragraph;
    }
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }

  return chunks;
}
