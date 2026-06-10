const LOCAL_EMBEDDING_DIM = 384;

function hashToken(token: string): number {
  let hash = 2166136261;
  for (let i = 0; i < token.length; i++) {
    hash ^= token.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[\s,.;:!?，。；：！？、\n\r\t]+/)
    .map((token) => token.trim())
    .filter((token) => token.length > 1);
}

export function localEmbed(text: string): number[] {
  const vector = new Array<number>(LOCAL_EMBEDDING_DIM).fill(0);
  const tokens = tokenize(text);

  for (const token of tokens) {
    const hash = hashToken(token);
    const index = hash % LOCAL_EMBEDDING_DIM;
    vector[index] += 1;
    vector[(hash >> 8) % LOCAL_EMBEDDING_DIM] += 0.5;
  }

  const norm = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0));
  if (norm === 0) return vector;

  return vector.map((value) => value / norm);
}

export function localEmbedTexts(texts: string[]): number[][] {
  return texts.map(localEmbed);
}

export function localEmbedQuery(text: string): number[] {
  return localEmbed(text);
}
