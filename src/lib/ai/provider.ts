export type AIMessage = { role: "system" | "user" | "assistant"; content: string };
export type AIRequest = { messages: AIMessage[]; mode: "teacher" | "assistant" };
export type AIResponse = { text: string; provider: string };

export interface AIProvider {
  generate(input: AIRequest): Promise<AIResponse>;
}

/**
 * Provider-independent contract. Implement concrete providers on the server
 * and keep credentials out of browser bundles.
 */
export function getAIProvider(): AIProvider {
  throw new Error("No AI provider configured yet. Add a server-side provider adapter.");
}
