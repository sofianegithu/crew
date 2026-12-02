/**
 * BYO provider keys: the ~10 major LLM providers a self-host admin can connect
 * with their own API key. Keys live server-side (provider_keys table, manager-only
 * RLS) and are never returned to the browser unmasked.
 */

export interface ProviderSpec {
  id: string;
  label: string;
  defaultBaseUrl: string;
  keyPlaceholder: string;
  docsUrl: string;
}

export const PROVIDERS: ProviderSpec[] = [
  { id: "openai", label: "OpenAI", defaultBaseUrl: "https://api.openai.com/v1", keyPlaceholder: "sk-...", docsUrl: "https://platform.openai.com/api-keys" },
  { id: "anthropic", label: "Anthropic", defaultBaseUrl: "https://api.anthropic.com", keyPlaceholder: "sk-ant-...", docsUrl: "https://console.anthropic.com/settings/keys" },
  { id: "deepseek", label: "DeepSeek", defaultBaseUrl: "https://api.deepseek.com/v1", keyPlaceholder: "sk-...", docsUrl: "https://platform.deepseek.com/api_keys" },
  { id: "openrouter", label: "OpenRouter", defaultBaseUrl: "https://openrouter.ai/api/v1", keyPlaceholder: "sk-or-...", docsUrl: "https://openrouter.ai/keys" },
  { id: "nvidia", label: "NVIDIA", defaultBaseUrl: "https://integrate.api.nvidia.com/v1", keyPlaceholder: "nvapi-...", docsUrl: "https://build.nvidia.com" },
  { id: "google", label: "Google Gemini", defaultBaseUrl: "https://generativelanguage.googleapis.com", keyPlaceholder: "AIza...", docsUrl: "https://aistudio.google.com/apikey" },
  { id: "mistral", label: "Mistral", defaultBaseUrl: "https://api.mistral.ai/v1", keyPlaceholder: "...", docsUrl: "https://console.mistral.ai/api-keys" },
  { id: "groq", label: "Groq", defaultBaseUrl: "https://api.groq.com/openai/v1", keyPlaceholder: "gsk_...", docsUrl: "https://console.groq.com/keys" },
  { id: "xai", label: "xAI", defaultBaseUrl: "https://api.x.ai/v1", keyPlaceholder: "xai-...", docsUrl: "https://console.x.ai" },
  { id: "together", label: "Together", defaultBaseUrl: "https://api.together.xyz/v1", keyPlaceholder: "...", docsUrl: "https://api.together.xyz/settings/api-keys" },
];

export function getProvider(id: string): ProviderSpec | undefined {
  return PROVIDERS.find((p) => p.id === id);
}

/** Base URL must be a plain https URL with no path tricks. */
export function validateBaseUrl(raw: string): { ok: boolean; value: string; error?: string } {
  const value = raw.trim().replace(/\/+$/, "");
  if (!value) return { ok: false, value, error: "Base URL is required" };
  let u: URL;
  try {
    u = new URL(value);
  } catch {
    return { ok: false, value, error: "Not a valid URL" };
  }
  if (u.protocol !== "https:") return { ok: false, value, error: "Must be https" };
  if (u.username || u.password || u.search || u.hash) return { ok: false, value, error: "No credentials, query or fragment in the URL" };
  return { ok: true, value };
}

export function maskKey(key: string): string {
  if (key.length <= 8) return "••••";
  return `${key.slice(0, 4)}••••${key.slice(-4)}`;
}

/** Cheap authenticated call that proves key + base URL work: list models. */
export async function testProviderKey(providerId: string, apiKey: string, baseUrl: string): Promise<{ ok: boolean; detail: string }> {
  const spec = getProvider(providerId);
  if (!spec) return { ok: false, detail: "Unknown provider" };
  const base = baseUrl || spec.defaultBaseUrl;
  let url: string;
  const headers: Record<string, string> = {};
  if (providerId === "anthropic") {
    url = `${base}/v1/models?limit=1`;
    headers["x-api-key"] = apiKey;
    headers["anthropic-version"] = "2023-06-01";
  } else if (providerId === "google") {
    url = `${base}/v1beta/models?pageSize=1`;
    headers["x-goog-api-key"] = apiKey;
  } else {
    url = `${base}/models`;
    headers["authorization"] = `Bearer ${apiKey}`;
  }
  try {
    const res = await fetch(url, { headers, signal: AbortSignal.timeout(12000) });
    if (res.ok) return { ok: true, detail: "Connection works" };
    const text = (await res.text()).slice(0, 200);
    if (res.status === 401 || res.status === 403) return { ok: false, detail: "Key rejected (401/403). Check the key." };
    return { ok: false, detail: `HTTP ${res.status}: ${text}` };
  } catch (e) {
    return { ok: false, detail: e instanceof Error ? e.message.slice(0, 200) : "Request failed" };
  }
}
