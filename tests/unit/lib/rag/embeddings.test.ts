import { describe, it, expect } from 'vitest';
import { chunkDocument } from '@/lib/ai/rag/embeddings';

describe('chunkDocument', () => {
  it('should return a single chunk for short text', () => {
    const text = 'This is a short paragraph.';
    const chunks = chunkDocument(text, { chunkSize: 1000 });
    expect(chunks).toHaveLength(1);
    expect(chunks[0]).toBe('This is a short paragraph.');
  });

  it('should split long text into multiple chunks', () => {
    const paragraphs = Array.from(
      { length: 20 },
      (_, i) => `Paragraph ${i + 1}. ` + 'Lorem ipsum dolor sit amet. '.repeat(10),
    );
    const text = paragraphs.join('\n\n');
    const chunks = chunkDocument(text, { chunkSize: 500, overlap: 100 });
    expect(chunks.length).toBeGreaterThan(1);
  });

  it('should not produce empty chunks', () => {
    const text = 'Para 1.\n\n\n\nPara 2.\n\n\n\nPara 3.';
    const chunks = chunkDocument(text, { chunkSize: 100 });
    for (const chunk of chunks) {
      expect(chunk.trim().length).toBeGreaterThan(0);
    }
  });

  it('should respect chunk size limits', () => {
    const paragraphs = Array.from(
      { length: 30 },
      (_, i) => `Section ${i + 1}: ` + 'Content word. '.repeat(20),
    );
    const text = paragraphs.join('\n\n');
    const chunks = chunkDocument(text, { chunkSize: 500, overlap: 50 });
    expect(chunks[0]!.length).toBeLessThanOrEqual(600);
  });

  it('should use default options when none provided', () => {
    const text = 'Simple text.';
    const chunks = chunkDocument(text);
    expect(chunks).toHaveLength(1);
  });
});
