export interface RetrievalResult {
  content: string;
  metadata: {
    filename: string;
    category: string;
    chunkIndex: number;
  };
  score: number;
}
