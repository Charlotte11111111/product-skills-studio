export async function readJsonResponse<T = unknown>(
  res: Response
): Promise<{ data: T | null; text: string }> {
  const text = await res.text();

  if (!text) {
    return { data: null, text: "" };
  }

  try {
    return { data: JSON.parse(text) as T, text };
  } catch {
    return { data: null, text };
  }
}

export function getResponseErrorMessage(
  res: Response,
  data: unknown,
  fallbackText: string
): string {
  if (
    data &&
    typeof data === "object" &&
    "error" in data &&
    data.error &&
    typeof data.error === "object" &&
    "message" in data.error &&
    typeof data.error.message === "string"
  ) {
    return data.error.message;
  }

  if (fallbackText && !fallbackText.startsWith("<!DOCTYPE")) {
    return fallbackText;
  }

  return `请求失败（HTTP ${res.status}）`;
}
