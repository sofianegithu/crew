/**
 * One server-side adapter interface for every model provider.
 * Adding a provider is a config change in model_registry + a case here.
 * API keys never reach the browser: this module is server-only.
 */

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface LlmResult {
  text: string;
  tokensIn: number;
  tokensOut: number;
  costUsd: number;
}

export interface RegistryModel {
  id: string; // "provider:model"
  provider: string;
  model_id: string;
  tier: "economy" | "balanced" | "premium";
  input_usd_per_mtok: number;
  output_usd_per_mtok: number;
  credit_markup: number;
}

export const CREDIT_USD = 0.01; // one credit = $0.01

export const MIN_CREDITS_PER_REPLY = 0.05;

export function creditsFor(model: RegistryModel, tokensIn: number, tokensOut: number): number {
  const usd =
    (tokensIn / 1_000_000) * model.input_usd_per_mtok +
    (tokensOut / 1_000_000) * model.output_usd_per_mtok;
  // Real-cost metering: provider cost times the registry markup (kept inside the 3-5x rule).
  // A small per-reply minimum keeps free models metered so caps and gauges still behave.
  const credits = Math.max((usd * model.credit_markup) / CREDIT_USD, MIN_CREDITS_PER_REPLY);
  return Math.round(credits * 100) / 100;
}

export function estimateCredits(model: RegistryModel, estTokens: number): number {
  return creditsFor(model, estTokens, Math.ceil(estTokens / 2));
}

async function callCloudflareAI(model: RegistryModel, messages: ChatMessage[], maxTokens = 2048): Promise<LlmResult> {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID!;
  const token = process.env.CLOUDFLARE_AI_TOKEN!;
  const res = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model.model_id}`,
    {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify({ messages, max_tokens: maxTokens }),
    }
  );
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`Cloudflare AI ${res.status}: ${t.slice(0, 300)}`);
  }
  const j = await res.json();
  const text: string = j?.result?.choices?.[0]?.message?.content ?? j?.result?.response ?? "";
  const tokensIn: number = j?.result?.usage?.prompt_tokens ?? 0;
  const tokensOut: number = j?.result?.usage?.completion_tokens ?? 0;
  const costUsd =
    (tokensIn / 1e6) * model.input_usd_per_mtok + (tokensOut / 1e6) * model.output_usd_per_mtok;
  return { text, tokensIn, tokensOut, costUsd };
}

async function callOpenRouter(model: RegistryModel, messages: ChatMessage[], maxTokens = 2048): Promise<LlmResult> {
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      authorization: `Bearer ${process.env.OPENROUTER_API_KEY!}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({ model: model.model_id, messages, max_tokens: maxTokens }),
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`OpenRouter ${res.status}: ${t.slice(0, 300)}`);
  }
  const j = await res.json();
  const text: string = j?.choices?.[0]?.message?.content ?? "";
  const tokensIn: number = j?.usage?.prompt_tokens ?? 0;
  const tokensOut: number = j?.usage?.completion_tokens ?? 0;
  const costUsd =
    (tokensIn / 1e6) * model.input_usd_per_mtok + (tokensOut / 1e6) * model.output_usd_per_mtok;
  return { text, tokensIn, tokensOut, costUsd };
}

async function callDeepSeek(model: RegistryModel, messages: ChatMessage[], maxTokens = 2048): Promise<LlmResult> {
  const res = await fetch("https://api.deepseek.com/chat/completions", {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.DEEPSEEK_API_KEY!}`, "content-type": "application/json" },
    // Thinking is on by default and would multiply output tokens; agents need a direct JSON reply.
    body: JSON.stringify({ model: model.model_id, messages, max_tokens: maxTokens, thinking: { type: "disabled" } }),
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`DeepSeek ${res.status}: ${t.slice(0, 300)}`);
  }
  const j = await res.json();
  const text: string = j?.choices?.[0]?.message?.content ?? "";
  const tokensIn: number = j?.usage?.prompt_tokens ?? 0;
  const tokensOut: number = j?.usage?.completion_tokens ?? 0;
  const costUsd =
    (tokensIn / 1e6) * model.input_usd_per_mtok + (tokensOut / 1e6) * model.output_usd_per_mtok;
  return { text, tokensIn, tokensOut, costUsd };
}

/** NVIDIA NIM (OpenAI-compatible). Free/trial endpoint: best-effort overflow only, behind ENABLE_NVIDIA_FALLBACK. */
async function callNvidia(model: RegistryModel, messages: ChatMessage[], maxTokens = 3000): Promise<LlmResult> {
  const res = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.NVIDIA_API_KEY!}`, "content-type": "application/json" },
    body: JSON.stringify({ model: model.model_id, messages, max_tokens: maxTokens }),
    signal: AbortSignal.timeout(55000),
  });
  if (!res.ok) throw new Error(`NVIDIA ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const j = await res.json();
  const text: string = j?.choices?.[0]?.message?.content ?? "";
  const tokensIn: number = j?.usage?.prompt_tokens ?? 0;
  const tokensOut: number = j?.usage?.completion_tokens ?? 0;
  return { text, tokensIn, tokensOut, costUsd: 0 };
}

export async function callModel(model: RegistryModel, messages: ChatMessage[], opts?: { maxTokens?: number }): Promise<LlmResult> {
  const mt = opts?.maxTokens;
  switch (model.provider) {
    case "cfai":
      return callCloudflareAI(model, messages, mt ?? 2048);
    case "deepseek":
      return callDeepSeek(model, messages, mt ?? 2048);
    case "nvidia":
      return callNvidia(model, messages, mt ?? 3000);
    case "openrouter":
      return callOpenRouter(model, messages, mt ?? 2048);
    default:
      throw new Error(`Unknown provider: ${model.provider}`);
  }
}
