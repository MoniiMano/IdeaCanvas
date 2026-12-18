import type { AiRequest, AiResult } from "@/features/ai-assistant/types/ai";

interface AiResponse {
  provider: "mock";
  disclaimer: string;
  result: AiResult;
}

export async function requestAi(request: AiRequest): Promise<AiResponse> {
  const response = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });
  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = payload && typeof payload === "object" && "error" in payload && typeof payload.error === "string"
      ? payload.error
      : "The assistant could not answer.";
    throw new Error(message);
  }
  return payload as AiResponse;
}
