import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

const baseUrl = "http://localhost:9999/v1";

async function getJson(path: string): Promise<unknown> {
  try {
    const response = await fetch(`${baseUrl}/${path}`, { signal: AbortSignal.timeout(1500) });
    if (response.ok) return await response.json();
  } catch {
    // Pi must remain usable when the local server is offline.
  }
}

type CatalogEntry = {
  id: string;
  labels?: string[];
  context_length?: number;
  max_context_window?: number;
  default?: boolean;
};

export default async function (pi: ExtensionAPI) {
  const [catalog, health] = await Promise.all([getJson("models"), getJson("health")]);
  const entries = (catalog as { data?: CatalogEntry[] } | undefined)?.data;
  if (!Array.isArray(entries)) return;
  const chat = entries.filter((entry) => typeof entry?.id === "string" && entry.labels?.includes("chat"));
  if (!chat.length) return;

  pi.registerProvider("lemonade", {
    baseUrl,
    api: "openai-completions",
    apiKey: "lemonade",
    compat: { supportsDeveloperRole: false, supportsReasoningEffort: false },
    models: chat.map((entry) => {
      const contextWindow = entry.context_length ?? entry.max_context_window ?? 32768;
      return {
        id: entry.id,
        name: entry.id,
        reasoning: entry.labels?.includes("reasoning") ?? false,
        input: entry.labels?.includes("vision") ? ["text", "image"] : ["text"],
        cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
        contextWindow,
        maxTokens: Math.min(contextWindow, 4096),
      };
    }),
  });

  const state = health as { model_loaded?: string; all_models_loaded?: unknown[] } | undefined;
  const preferred = chat.find((entry) => entry.default === true)?.id ??
    (state?.all_models_loaded?.length === 1 ? state.model_loaded : undefined);
  if (!preferred) return;

  pi.on("session_start", async (event, ctx) => {
    if (event.reason !== "startup" && event.reason !== "new") return;
    if (process.argv.some((arg) => /^--(?:model|provider|session|resume|continue)(?:=|$)/.test(arg) || arg === "-r" || arg === "-c")) return;
    const model = ctx.modelRegistry.find("lemonade", preferred);
    if (model) await pi.setModel(model);
  });
}
