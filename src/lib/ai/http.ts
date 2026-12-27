import { extractJson } from "./normalize";

export type ChatArgs = {
  apiKey: string;
  model: string;
  system: string;
  user: string;
  maxTokens: number;
  temperature: number;
  /** Ask the provider for strict JSON (when the model supports it). */
  jsonMode?: boolean;
  signal: AbortSignal;
};

export type ProviderClient = (
  args: ChatArgs,
) => Promise<{ output: unknown; model: string }>;

export class ProviderError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ProviderError";
  }
  get retryable() {
    // Account/key failures cannot be repaired by selecting another model.
    return ![401, 402, 403].includes(this.status);
  }
  /** OpenRouter's account-wide cap on free requests per day. */
  get dailyCap() {
    return this.status === 429 && /free-models-per-day/i.test(this.message);
  }
}

/**
 * Whether a failure is the model's fault, so another model may work.
 * OpenRouter cooldowns are shared by all users, so one account's own limit must not count.
 */
export function isModelFailure(error: unknown): boolean {
  if (error instanceof ProviderError)
    return (
      error.status >= 500 ||
      error.status === 404 ||
      (error.status === 429 &&
        !/free-models-per-|new accounts are limited/i.test(error.message))
    );
  return error instanceof Error && error.name === "TimeoutError";
}

async function readError(res: Response, provider: string): Promise<never> {
  let detail = "";
  try {
    const body = (await res.json()) as {
      error?: { message?: string };
      message?: string;
    };
    detail = body.error?.message ?? body.message ?? "";
  } catch {
    // ignore body parse errors
  }
  const suffix = detail ? `: ${detail}` : "";
  throw new ProviderError(
    `${provider} API error (${res.status})${suffix}`,
    res.status,
  );
}

// gemini-3.8-flash rejects MINIMAL with HTTP 400. Unlisted models keep their default.
const GEMINI_THINKING_LEVEL: Record<string, string> = {
  "gemini-3.8-flash": "LOW",
  "gemini-3.5-flash-lite": "MINIMAL",
};

/** Google Gemini: generateContent REST endpoint with JSON response schema. */
export const geminiClient: ProviderClient = async (args) => {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    args.model,
  )}:generateContent`;
  const thinkingLevel = GEMINI_THINKING_LEVEL[args.model];

  const res = await fetch(url, {
    signal: args.signal,
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-goog-api-key": args.apiKey,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: args.system }] },
      contents: [{ role: "user", parts: [{ text: args.user }] }],
      generationConfig: {
        temperature: args.temperature,
        maxOutputTokens: args.maxTokens,
        responseMimeType: "application/json",
        ...(thinkingLevel && { thinkingConfig: { thinkingLevel } }),
      },
    }),
  });

  if (!res.ok) await readError(res, "Gemini");

  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text =
    data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ??
    "";
  if (!text) throw new Error("Gemini returned an empty response");
  return { output: extractJson(text), model: args.model };
};

/** Groq: OpenAI-compatible chat completions. */
export const groqClient: ProviderClient = async (args) => {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    signal: args.signal,
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${args.apiKey}`,
    },
    body: JSON.stringify({
      model: args.model,
      max_tokens: args.maxTokens,
      temperature: args.temperature,
      // Hidden reasoning spends max_tokens too, and can cut the JSON short.
      reasoning_effort: "low",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: args.system },
        { role: "user", content: args.user },
      ],
    }),
  });

  if (!res.ok) await readError(res, "Groq");

  const data = (await res.json()) as {
    model?: string;
    choices?: { message?: { content?: string }; finish_reason?: string }[];
  };
  if (data.choices?.[0]?.finish_reason === "length") {
    // Not a 5xx: that would tell the user Groq is overloaded.
    throw new ProviderError("Groq returned an incomplete reading.", 422);
  }
  const text = data.choices?.[0]?.message?.content ?? "";
  if (!text) throw new Error("Groq returned an empty response");
  return { output: extractJson(text), model: data.model || args.model };
};

/** OpenRouter: OpenAI-compatible chat completions. */
export const openrouterClient: ProviderClient = async (args) => {
  const body: Record<string, unknown> = {
    model: args.model,
    temperature: args.temperature,
    max_tokens: args.maxTokens,
    // Prefer responsive endpoints, and never fall through to a paid endpoint.
    provider: { sort: "latency", max_price: { prompt: 0, completion: 0 } },
    reasoning: { enabled: false },
    messages: [
      { role: "system", content: args.system },
      { role: "user", content: args.user },
    ],
  };
  // Some free models reject response_format only send it when supported.
  if (args.jsonMode) {
    body.response_format = { type: "json_object" };
  }

  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    signal: args.signal,
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${args.apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) await readError(res, "OpenRouter");

  const data = (await res.json()) as {
    model?: string;
    error?: { code?: number; message?: string };
    choices?: {
      message?: { content?: string };
      finish_reason?: string;
      error?: { code?: number; message?: string };
    }[];
  };
  // OpenRouter can deliver upstream errors in a body with HTTP status 200.
  const error = data.error ?? data.choices?.[0]?.error;
  if (error)
    throw new ProviderError(
      error.message ?? "OpenRouter generation failed",
      Number(error.code) || 502,
    );
  if (data.choices?.[0]?.finish_reason === "length") {
    throw new ProviderError(
      "OpenRouter returned an incomplete reading. Trying another model.",
      502,
    );
  }
  const text = data.choices?.[0]?.message?.content ?? "";
  if (!text) throw new Error("OpenRouter returned an empty response");
  return { output: extractJson(text), model: data.model || args.model };
};
