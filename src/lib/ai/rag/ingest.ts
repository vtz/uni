import * as fs from 'fs';
import * as path from 'path';
import { chunkDocument, generateEmbeddings, type DocumentChunk } from './embeddings';
import { logger } from '@/lib/logger';

/**
 * Ingest a markdown document into the embedding store.
 * This is used during seed/setup to embed the university guide, glossary, etc.
 */
export async function ingestMarkdownDocument(
  filePath: string,
  sourceType: string,
  sourceId: string,
): Promise<DocumentChunk[]> {
  const content = fs.readFileSync(filePath, 'utf-8');
  const chunks = chunkDocument(content);

  logger.info({ filePath, sourceType, chunkCount: chunks.length }, 'Starting document ingestion');

  const documentChunks: DocumentChunk[] = chunks.map((chunk, index) => ({
    content: chunk,
    metadata: {
      source_type: sourceType,
      source_id: sourceId,
      chunk_index: index,
      total_chunks: chunks.length,
      file_path: path.basename(filePath),
    },
  }));

  // Generate embeddings for all chunks
  const embeddings = await generateEmbeddings(chunks);

  // TODO: Store in Supabase
  // for (let i = 0; i < documentChunks.length; i++) {
  //   await supabase.from('document_embeddings').insert({
  //     source_type: documentChunks[i].metadata.source_type,
  //     source_id: documentChunks[i].metadata.source_id,
  //     content: documentChunks[i].content,
  //     metadata: documentChunks[i].metadata,
  //     embedding: embeddings[i],
  //   });
  // }

  void embeddings;

  logger.info({ sourceType, chunksEmbedded: documentChunks.length }, 'Document ingestion complete');

  return documentChunks;
}

/**
 * Ingest all existing knowledge base documents.
 */
export async function ingestAllDocuments(dataDir: string): Promise<void> {
  const documents = [
    {
      file: 'florida-universities-application-guide.md',
      sourceType: 'university_guide',
      sourceId: 'fl-app-guide',
    },
    {
      file: 'florida-universities-summary.md',
      sourceType: 'university_guide',
      sourceId: 'fl-summary',
    },
  ];

  const glossaryPath = path.resolve(dataDir, '..', 'glossary-admissions-terms.md');
  if (fs.existsSync(glossaryPath)) {
    documents.push({
      file: '../glossary-admissions-terms.md',
      sourceType: 'glossary',
      sourceId: 'admissions-glossary',
    });
  }

  for (const doc of documents) {
    const filePath = path.resolve(dataDir, doc.file);
    if (fs.existsSync(filePath)) {
      await ingestMarkdownDocument(filePath, doc.sourceType, doc.sourceId);
    } else {
      logger.warn({ filePath }, 'Document not found, skipping');
    }
  }
}
