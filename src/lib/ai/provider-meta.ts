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
  claude: {
    label: "Anthropic Claude",
    keyPrefixHint: "sk-ant-…",
    docsUrl: "https://console.anthropic.com/settings/keys",
    defaultModel: "claude-sonnet-4-5",
    models: [
      { id: "claude-sonnet-4-5", label: "Claude Sonnet 4.5", note: "model.note.balanced" },
      { id: "claude-opus-4-1", label: "Claude Opus 4.1", note: "model.note.profound" },
      { id: "claude-haiku-4-5", label: "Claude Haiku 4.5", note: "model.note.speedy" },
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
