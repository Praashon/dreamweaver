import type { AiProvider } from "@/lib/types";
import type { MessageKey } from "@/lib/i18n/translate";

/** `note` is a translation key for the short descriptor after the name. */
export type ModelOption = { id: string; label: string; note: MessageKey };

export const PROVIDER_META: Record<
  AiProvider,
  {
    label: string;
    keyPrefixHint: string;
    docsUrl: string;
    models: ModelOption[];
    defaultModel: string;
  }
> = {
  gemini: {
    label: "Google Gemini",
    keyPrefixHint: "AIza…",
    docsUrl: "https://aistudio.google.com/apikey",
    defaultModel: "gemini-3.5-flash-lite",
    models: [
      { id: "gemini-3.8-flash", label: "Gemini 3.8 Flash", note: "model.note.fast" },
      { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash Lite", note: "model.note.quickest" },
      { id: "gemini-2.5-pro", label: "Gemini 2.5 Pro", note: "model.note.deepest" },
    ],
  },
  groq: {
    label: "Groq",
    keyPrefixHint: "gsk_…",
    docsUrl: "https://console.groq.com/keys",
    defaultModel: "openai/gpt-oss-120b",
    models: [
      { id: "openai/gpt-oss-120b", label: "GPT-OSS 120B", note: "model.note.deepest" },
    ],
  },
  openrouter: {
    label: "OpenRouter",
    keyPrefixHint: "sk-or-…",
    docsUrl: "https://openrouter.ai/keys",
    // Fallback only the real default is resolved from the live free-model
    // scan at request time (see lib/ai/openrouter-models.ts).
    defaultModel: "openrouter/free",
    models: [],
  },
};
