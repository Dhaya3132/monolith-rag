import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env';

const ai = new GoogleGenAI({ apiKey: env.geminiApiKey });

function normalizeVector(values: number[]): number[] {
  const norm = Math.sqrt(values.reduce((acc, v) => acc + v * v, 0));
  if (!norm) return values;
  return values.map((v) => v / norm);
}

export async function embedTexts(
  texts: string[],
  taskType: 'RETRIEVAL_DOCUMENT' | 'RETRIEVAL_QUERY' = 'RETRIEVAL_DOCUMENT'
): Promise<number[][]> {
  if (texts.length === 0) return [];

  const vectors: number[][] = [];
  const batchSize = 20;

  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);
    const response = await ai.models.embedContent({
      model: env.geminiEmbeddingModel,
      contents: batch,
      config: {
        outputDimensionality: env.geminiEmbeddingDim,
        taskType,
      },
    });

    const embeddings = response.embeddings ?? [];
    for (const item of embeddings) {
      if (!item.values || item.values.length === 0) {
        throw new Error('Empty embedding returned by Gemini');
      }
      vectors.push(normalizeVector(item.values));
    }
  }

  return vectors;
}