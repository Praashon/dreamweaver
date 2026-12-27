import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { withDeadline } from "../src/lib/ai/deadline";
import { groqClient } from "../src/lib/ai/http";
import {
  groundScripture,
  normalizeInterpretation,
} from "../src/lib/ai/normalize";
import { HINDU_SYSTEM_PROMPT } from "../src/lib/ai/prompt";
import { VERSE_BANK } from "../src/lib/ai/verse-bank";
import { translateReading } from "../src/lib/ai/translate-reading";
import { translate } from "../src/lib/i18n/translate";
import { toAiProvider } from "../src/lib/types";
import { generateInterpretation } from "../src/lib/ai/generate";
import {
  getFreeModels,
  getCandidateModels,
  markModelHealthy,
} from "../src/lib/ai/openrouter-models";

const originalFetch = globalThis.fetch;
const fixture = {
  title: "A flooded city",
  summary: "A changing situation.",
  reading: ["The water reflects uncertainty."],
  emotions: [{ emoji: "🤔", label: "curious", intensity: 60 }],
  symbols: [{ name: "water", meaning: "Change", element: "water" }],
};
const options = {
  apiKey: "test-key",
  provider: "openrouter" as const,
  description: "I was flying over a flooded city.",
  lens: "general" as const,
};
const ids = [
  "openrouter/free",
  "test/a:free",
  "test/b:free",
  "test/c:free",
  "test/d:free",
];
const catalog = ids.map((id) => ({
  id,
  pricing: { prompt: "0", completion: "0" },
  architecture: { output_modalities: ["text"] },
  supported_parameters: ["response_format"],
}));
function completion(model = "test/actual:free") {
  return Response.json({
    model,
    choices: [
      { message: { content: JSON.stringify(fixture) }, finish_reason: "stop" },
    ],
  });
}
async function setup(
  handler: (
    body: Record<string, unknown>,
    init: RequestInit,
  ) => Promise<Response> | Response,
  models = catalog,
) {
  for (const id of ids) markModelHealthy(id);
  globalThis.fetch = async (input, init) =>
    String(input).endsWith("/models")
      ? Response.json({ data: models })
      : handler(JSON.parse(String(init?.body)), init!);
  await getFreeModels(true);
}
afterEach(() => {
  globalThis.fetch = originalFetch;
});

test("unavailable saved model falls back, records actual model, and keeps automatic routing", async () => {
  const attempted: string[] = [];
  await setup((body) => {
    attempted.push(String(body.model));
    if (body.model === "test/a:free")
      return Response.json(
        { error: { message: "No endpoints" } },
        { status: 404 },
      );
    assert.deepEqual(body.provider, {
      sort: "latency",
      max_price: { prompt: 0, completion: 0 },
    });
    assert.deepEqual(body.reasoning, { enabled: false });
    return completion();
  });
  const result = await generateInterpretation({
    ...options,
    model: "test/a:free",
  });
  assert.deepEqual(attempted, ["test/a:free", "openrouter/free"]);
  assert.equal(result.model, "test/actual:free");
  assert.equal(result.preferenceModel, "openrouter/free");
  assert.match(result.failoverNotice!, /test\/actual:free/);
  assert.ok(
    !(await getCandidateModels("test/a:free")).candidates.some(
      (m) => m.id === "test/a:free",
    ),
  );
});

test("retired saved models are replaced immediately and the switch is reported", async () => {
  const attempted: string[] = [];
  await setup((body) => {
    attempted.push(String(body.model));
    return completion();
  });
  const result = await generateInterpretation({
    ...options,
    model: "retired/model:free",
  });
  assert.deepEqual(attempted, ["openrouter/free"]);
  assert.ok(result.failoverNotice);
});

test("invalid structured output retries the next model", async () => {
  let calls = 0;
  await setup(() =>
    ++calls === 1
      ? Response.json({ choices: [{ message: { content: "{}" } }] })
      : completion(),
  );
  const result = await generateInterpretation(options);
  assert.equal(calls, 2);
  assert.equal(result.interpretation.title, fixture.title);
});

test("HTTP 200 generation errors are recognized and can fall back", async () => {
  let calls = 0;
  await setup(() =>
    ++calls === 1
      ? Response.json({ error: { code: 429, message: "Rate limited" } })
      : completion(),
  );
  await generateInterpretation(options);
  assert.equal(calls, 2);
});

test("invalid API keys fail immediately without trying every model", async () => {
  let calls = 0;
  await setup(() => {
    calls++;
    return Response.json(
      { error: { message: "Invalid key" } },
      { status: 401 },
    );
  });
  await assert.rejects(
    generateInterpretation(options),
    /rejected your API key/,
  );
  assert.equal(calls, 1);
});

test("upstream congestion cools models down and is not reported as a used-up quota", async () => {
  let calls = 0;
  await setup(() => {
    calls++;
    return Response.json(
      { error: { message: "Provider returned error" } },
      { status: 429 },
    );
  });
  await assert.rejects(generateInterpretation(options), { code: "overloaded" });
  assert.equal(calls, 3);
  assert.deepEqual(
    (await getCandidateModels()).candidates.map((m) => m.id),
    ["test/c:free", "test/d:free"],
  );
});

for (const [limit, code] of [
  ["free-models-per-day", "rate_limited"],
  ["free-models-per-min", "overloaded"],
]) {
  test(`${limit} is reported as ${code} without cooling models for other users`, async () => {
    await setup(() =>
      Response.json(
        { error: { message: `Rate limit exceeded: ${limit}.` } },
        { status: 429 },
      ),
    );
    await assert.rejects(generateInterpretation(options), { code });
    assert.equal((await getCandidateModels()).candidates[0].id, ids[0]);
  });
}

test("Gemini sends only the thinking level each model accepts", async () => {
  const levels: unknown[] = [];
  globalThis.fetch = async (input, init) => {
    const { generationConfig } = JSON.parse(String(init?.body));
    levels.push([
      String(input).match(/models\/(.+):/)![1],
      generationConfig.thinkingConfig?.thinkingLevel,
    ]);
    return Response.json({
      candidates: [{ content: { parts: [{ text: JSON.stringify(fixture) }] } }],
    });
  };
  for (const model of [undefined, "gemini-3.8-flash", "gemini-2.5-pro"])
    await generateInterpretation({ ...options, provider: "gemini", model });
  assert.deepEqual(levels, [
    ["gemini-3.5-flash-lite", "MINIMAL"],
    ["gemini-3.8-flash", "LOW"],
    ["gemini-2.5-pro", undefined],
  ]);
});

function geminiFetch(handler: (model: string, init: RequestInit) => Promise<Response> | Response) {
  const attempted: string[] = [];
  globalThis.fetch = async (input, init) => {
    const model = String(input).match(/models\/(.+):/)![1];
    attempted.push(model);
    return handler(model, init!);
  };
  return attempted;
}
const geminiReading = () =>
  Response.json({
    candidates: [{ content: { parts: [{ text: JSON.stringify(fixture) }] } }],
  });
const geminiError = (status: number, message = "Failed") =>
  Response.json({ error: { message } }, { status });
const flash = {
  ...options,
  provider: "gemini" as const,
  model: "gemini-3.8-flash",
};

test("an overloaded Gemini model falls back once to Flash Lite with a notice", async () => {
  const attempted = geminiFetch((model) =>
    model === "gemini-3.8-flash" ? geminiError(503) : geminiReading(),
  );
  const result = await generateInterpretation(flash);
  assert.deepEqual(attempted, ["gemini-3.8-flash", "gemini-3.5-flash-lite"]);
  assert.equal(result.model, "gemini-3.5-flash-lite");
  assert.match(result.failoverNotice!, /gemini-3\.5-flash-lite/);
});

test("a hanging Gemini model is abandoned at 25 seconds for Flash Lite", async (t) => {
  let started!: () => void;
  const firstStarted = new Promise<void>((resolve) => {
    started = resolve;
  });
  const attempted = geminiFetch((model, init) => {
    if (model !== "gemini-3.8-flash") return geminiReading();
    started();
    return new Promise<Response>((_resolve, reject) => {
      init.signal!.addEventListener("abort", () => reject(init.signal!.reason), {
        once: true,
      });
    });
  });
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const pending = generateInterpretation(flash);
  await firstStarted;
  t.mock.timers.tick(25_001);
  assert.equal((await pending).model, "gemini-3.5-flash-lite");
  assert.equal(attempted.length, 2);
});

for (const [status, message, code] of [
  [401, "Bad key", "invalid_key"],
  [402, "No credits", "quota"],
  [403, "Forbidden", "access_denied"],
  [400, "API key not valid", "invalid_key"],
  [429, "Quota exceeded", "rate_limited"],
] as const) {
  test(`Gemini ${status} (${code}) fails without trying Flash Lite`, async () => {
    const attempted = geminiFetch(() => geminiError(status, message));
    await assert.rejects(generateInterpretation(flash), { code });
    assert.deepEqual(attempted, ["gemini-3.8-flash"]);
  });
}

test("Gemini Flash Lite does not retry itself", async () => {
  const attempted = geminiFetch(() => geminiError(503));
  await assert.rejects(
    generateInterpretation({ ...flash, model: "gemini-3.5-flash-lite" }),
    { code: "overloaded" },
  );
  assert.deepEqual(attempted, ["gemini-3.5-flash-lite"]);
});

const translation = {
  apiKey: "test-key",
  provider: "gemini" as const,
  model: "gemini-3.8-flash",
  reading: normalizeInterpretation(fixture),
  target: "ne" as const,
};
const geminiTranslation = () =>
  Response.json({
    candidates: [
      {
        content: {
          parts: [
            {
              text: JSON.stringify({
                title: "डुबेको सहर",
                reading: ["पानी"],
                emotionLabels: ["जिज्ञासा"],
                symbols: [{ name: "पानी", meaning: "परिवर्तन" }],
                shlokas: [],
                shastraRefs: [],
              }),
            },
          ],
        },
      },
    ],
  });

test("a translation falls back once to Flash Lite when Gemini is overloaded", async () => {
  const attempted = geminiFetch((model) =>
    model === "gemini-3.8-flash" ? geminiError(503) : geminiTranslation(),
  );
  const result = await translateReading(translation);
  assert.deepEqual(attempted, ["gemini-3.8-flash", "gemini-3.5-flash-lite"]);
  assert.equal(result.model, "gemini-3.5-flash-lite");
  assert.equal(result.interpretation.title, "डुबेको सहर");
});

test("a hanging translation is abandoned at 25 seconds for Flash Lite", async (t) => {
  let started!: () => void;
  const firstStarted = new Promise<void>((resolve) => {
    started = resolve;
  });
  const attempted = geminiFetch((model, init) => {
    if (model !== "gemini-3.8-flash") return geminiTranslation();
    started();
    return new Promise<Response>((_resolve, reject) => {
      init.signal!.addEventListener("abort", () => reject(init.signal!.reason), {
        once: true,
      });
    });
  });
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const pending = translateReading(translation);
  await firstStarted;
  t.mock.timers.tick(25_001);
  assert.equal((await pending).model, "gemini-3.5-flash-lite");
  assert.equal(attempted.length, 2);
});

for (const [status, message] of [
  [401, "Bad key"],
  [400, "API key not valid"],
  [429, "Quota exceeded"],
] as const) {
  test(`a Gemini ${status} translation error does not try Flash Lite`, async () => {
    const attempted = geminiFetch(() => geminiError(status, message));
    await assert.rejects(translateReading(translation));
    assert.deepEqual(attempted, ["gemini-3.8-flash"]);
  });
}

test("a Flash Lite translation does not retry itself", async () => {
  const attempted = geminiFetch(() => geminiError(503));
  await assert.rejects(
    translateReading({ ...translation, model: "gemini-3.5-flash-lite" }),
  );
  assert.deepEqual(attempted, ["gemini-3.5-flash-lite"]);
});

test("a Gemini 429 still reports a rate limit", async () => {
  globalThis.fetch = async () =>
    Response.json({ error: { message: "Quota exceeded" } }, { status: 429 });
  await assert.rejects(
    generateInterpretation({ ...options, provider: "gemini" }),
    { code: "rate_limited" },
  );
});

test("a stalled provider is aborted at 20 seconds and the next model runs", async (t) => {
  let calls = 0;
  let firstSignal: AbortSignal | undefined;
  let started!: () => void;
  const firstStarted = new Promise<void>((resolve) => {
    started = resolve;
  });
  await setup((_body, init) => {
    calls++;
    if (calls > 1) return completion();
    firstSignal = init.signal!;
    started();
    return new Promise<Response>((_resolve, reject) => {
      init.signal!.addEventListener(
        "abort",
        () => reject(init.signal!.reason),
        { once: true },
      );
    });
  });
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const pending = generateInterpretation(options);
  await firstStarted;
  t.mock.timers.tick(20_001);
  const result = await pending;
  assert.equal(firstSignal?.aborted, true);
  assert.equal(calls, 2);
  assert.equal(result.model, "test/actual:free");
  t.mock.timers.reset();
});

test("cancelling a request aborts the provider and prevents another attempt", async () => {
  const controller = new AbortController();
  let calls = 0;
  await setup((_body, init) => {
    calls++;
    return new Promise<Response>((_resolve, reject) => {
      init.signal!.addEventListener(
        "abort",
        () => reject(init.signal!.reason),
        { once: true },
      );
      controller.abort();
    });
  });
  await assert.rejects(
    generateInterpretation({ ...options, signal: controller.signal }),
    { name: "AbortError" },
  );
  assert.equal(calls, 1);
});

test("deadline bounds even a task that ignores cancellation", async () => {
  let signal: AbortSignal | undefined;
  await assert.rejects(
    withDeadline((s) => {
      signal = s;
      return new Promise(() => {});
    }, 5),
    { name: "TimeoutError" },
  );
  assert.equal(signal?.aborted, true);
});

test("catalog failure retains last known models and does not rescan on every request", async () => {
  await setup(() => completion());
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    throw new Error("offline");
  };
  const failed = await getFreeModels(true);
  assert.equal(failed.stale, true);
  assert.ok(failed.models.some((m) => m.id === "test/a:free"));
  await getFreeModels();
  await getCandidateModels();
  assert.equal(calls, 1);
});

test("catalog excludes paid free-suffix models and non-text models", async () => {
  await setup(
    () => completion(),
    [
      ...catalog,
      {
        ...catalog[1],
        id: "paid/model:free",
        pricing: { prompt: "1", completion: "1" },
      },
      {
        ...catalog[1],
        id: "image/model:free",
        architecture: { output_modalities: ["image"] },
      },
    ],
  );
  const { models } = await getFreeModels();
  assert.ok(
    !models.some((m) => m.id.startsWith("paid/") || m.id.startsWith("image/")),
  );
});

test("database save failures do not generate another reading", async () => {
  process.env.DATABASE_URL = "postgresql://test:test@example.test/test";
  process.env.OPENROUTER_API_KEY = "test-key";
  const { interpretAndSaveDream } = await import("../src/lib/ai/engine");
  let calls = 0;
  let inserts = 0;
  await setup(() => {
    calls++;
    return completion();
  });
  const database = {
    select: () => ({
      from: () => ({ where: () => ({ limit: async () => [] }) }),
    }),
    insert: () => ({
      values: async () => {
        inserts++;
        throw new Error("Database unavailable");
      },
    }),
  } as unknown as NonNullable<
    Parameters<typeof interpretAndSaveDream>[0]["database"]
  >;
  await assert.rejects(
    interpretAndSaveDream({ ...options, userId: "test-user", database }),
    /Database unavailable/,
  );
  assert.equal(calls, 1);
  assert.equal(inserts, 1);
});

const groqArgs = {
  apiKey: "gsk_test",
  model: "openai/gpt-oss-120b",
  system: "Return JSON.",
  user: "A dream",
  maxTokens: 2200,
  temperature: 0.7,
  signal: new AbortController().signal,
};

test("Groq receives an OpenAI-style JSON request", async () => {
  let url = "";
  let init!: RequestInit;
  globalThis.fetch = async (input, requestInit) => {
    url = String(input);
    init = requestInit!;
    return completion("openai/gpt-oss-120b");
  };
  const result = await groqClient(groqArgs);
  assert.equal(url, "https://api.groq.com/openai/v1/chat/completions");
  assert.equal(init.method, "POST");
  assert.equal(init.signal, groqArgs.signal);
  assert.equal(new Headers(init.headers).get("authorization"), "Bearer gsk_test");
  assert.deepEqual(JSON.parse(String(init.body)), {
    model: "openai/gpt-oss-120b",
    max_tokens: 2200,
    temperature: 0.7,
    reasoning_effort: "low",
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: "Return JSON." },
      { role: "user", content: "A dream" },
    ],
  });
  assert.deepEqual(result, { output: fixture, model: "openai/gpt-oss-120b" });
});

test("Groq errors keep their status and message, and empty replies are rejected", async () => {
  globalThis.fetch = async () =>
    Response.json({ error: { message: "Slow down" } }, { status: 429 });
  await assert.rejects(groqClient(groqArgs), {
    name: "ProviderError",
    status: 429,
    message: "Groq API error (429): Slow down",
  });
  globalThis.fetch = async () => Response.json({ choices: [] });
  await assert.rejects(groqClient(groqArgs), /empty response/);
});

test("a truncated Groq reply is reported as an unfinished reading", async () => {
  globalThis.fetch = async () =>
    Response.json({
      choices: [
        {
          message: { content: JSON.stringify(fixture) },
          finish_reason: "length",
        },
      ],
    });
  await assert.rejects(
    generateInterpretation({ ...options, provider: "groq" }),
    { code: "incomplete", detail: "Groq returned an incomplete reading." },
  );
});

for (const [status, code] of [
  [400, "incomplete"],
  [401, "invalid_key"],
  [429, "rate_limited"],
  [503, "overloaded"],
] as const) {
  test(`a Groq ${status} is reported as ${code} after one attempt`, async () => {
    let calls = 0;
    globalThis.fetch = async () => {
      calls++;
      return Response.json({ error: { message: "Failed" } }, { status });
    };
    await assert.rejects(
      generateInterpretation({ ...options, provider: "groq" }),
      { code },
    );
    assert.equal(calls, 1);
  });
}

test("retired or missing providers fall back to Gemini", () => {
  assert.equal(toAiProvider("claude"), "gemini");
  assert.equal(toAiProvider(null), "gemini");
  assert.equal(toAiProvider("groq"), "groq");
});

const hinduReading = (over: Record<string, unknown>) =>
  normalizeInterpretation({ ...fixture, ...over }, "hindu");
const fromBank = (id: string, relevance: string) => {
  const { source, sanskrit, meaning } = VERSE_BANK.find((v) => v.id === id)!;
  return { source, sanskrit, meaning, relevance };
};

test("verse ids resolve to the bank and spoofed scripture is ignored", () => {
  const { shlokas } = hinduReading({
    shlokas: [
      {
        id: "bg-2-22",
        relevance: "It fits.",
        source: "Garuda Purana, dream omens chapter",
        sanskrit: "नकली श्लोक नकली श्लोक",
        meaning: "Invented",
      },
      { id: "rv-10-164-1", relevance: "It helps." },
    ],
  });
  assert.deepEqual(shlokas, [
    fromBank("bg-2-22", "It fits."),
    fromBank("rv-10-164-1", "It helps."),
  ]);
});

test("unknown verse ids are dropped without using up the limit", () => {
  const { shlokas } = hinduReading({
    shlokas: [
      { id: "garuda-purana-1", relevance: "x" },
      { id: "constructor", relevance: "x" },
      { source: "Rig Veda 1.1.1", sanskrit: "अग्निमीळे पुरोहितं", meaning: "x" },
      null,
      { id: "bg-2-20", relevance: "Kept." },
    ],
  });
  assert.deepEqual(shlokas, [fromBank("bg-2-20", "Kept.")]);
  assert.throws(
    () => hinduReading({ shlokas: [{ id: "invented", relevance: "x" }] }),
    /verse bank/,
  );
});

test("duplicate verse ids are kept once and at most three verses are shown", () => {
  const pick = (id: string) => ({ id, relevance: id });
  const { shlokas } = hinduReading({
    shlokas: ["bg-2-20", "bg-2-20", "isha-1", "ys-1-38", "bg-2-14"].map(pick),
  });
  assert.deepEqual(
    shlokas!.map((s) => s.relevance),
    ["bg-2-20", "isha-1", "ys-1-38"],
  );
});

test("the model cannot set citations on summaries or the scripture note", () => {
  const result = hinduReading({
    shlokas: [{ id: "isha-1", relevance: "x" }],
    shastraRefs: [
      { source: "Garuda Purana, dream omens chapter", tradition: "Purana 1.2", teaching: "A." },
      { source: "Purana", teaching: "B." },
    ],
    scriptureNote: "Based on Agni Purana 229.",
  });
  assert.deepEqual(
    result.shastraRefs!.map((r) => [r.tradition, r.source]),
    [
      ["Traditional summary", "Shastra"],
      ["Traditional summary", "Purana"],
    ],
  );
  assert.doesNotMatch(result.scriptureNote!, /Agni/);
});

test("the prompt lists every verse id once and sends no Sanskrit", () => {
  assert.equal(new Set(VERSE_BANK.map((v) => v.id)).size, 28);
  assert.equal(VERSE_BANK.length, 28);
  for (const verse of VERSE_BANK)
    assert.equal(
      HINDU_SYSTEM_PROMPT.split(`- ${verse.id}: ${verse.whenToUse}\n`).length,
      2,
      verse.id,
    );
  assert.doesNotMatch(HINDU_SYSTEM_PROMPT, /[\u0900-\u097F]/);
  assert.doesNotMatch(HINDU_SYSTEM_PROMPT, /https?:|Whitney|Wikisource/);
});

const invented = {
  source: "Garuda Purana, dream omens chapter",
  sanskrit: "स्वप्ने दृष्टं फलं नित्यं भवति",
  meaning: "Invented",
  relevance: "x",
};

test("old readings show only bank verses, generic sources and the fixed note", () => {
  const bank = VERSE_BANK.find((v) => v.id === "bg-2-47")!;
  const old = {
    ...hinduReading({ shlokas: [{ id: "isha-1", relevance: "x" }] }),
    shlokas: [
      invented,
      {
        source: "Bhagavad Gita 99.1",
        sanskrit: `  ${bank.sanskrit.replace("। ", " ।\n").replace("॥", " ॥ २.४७ ॥")}`,
        meaning: "A wrong gloss",
        relevance: "Kept.",
      },
    ],
    shastraRefs: [
      { source: "Agni Purana, chapter 229", tradition: "Purana", teaching: "A.", relevance: "" },
      { source: "Purana", tradition: "Traditional summary", teaching: "B.", relevance: "" },
    ],
    scriptureNote: "Based on the Garuda Purana.",
  };
  const saved = structuredClone(old);
  const shown = groundScripture(old, old, "en");
  assert.deepEqual(shown.shlokas, [fromBank("bg-2-47", "Kept.")]);
  assert.deepEqual(shown.shastraRefs, [old.shastraRefs[1]]);
  assert.equal(shown.scriptureNote, translate("en", "fallback.scriptureNote"));
  assert.deepEqual(shown.reading, old.reading);
  assert.deepEqual(old, saved);
});

test("an old reading with no bank verse has none left, which hides the section", () => {
  const old = {
    ...hinduReading({ shlokas: [{ id: "isha-1", relevance: "x" }] }),
    shlokas: [invented],
  };
  assert.deepEqual(groundScripture(old, old, "en").shlokas, []);
});

test("translated meanings survive only when translated from the bank", () => {
  const original = hinduReading({ shlokas: [{ id: "isha-1", relevance: "x" }] });
  const translated = {
    ...original,
    shlokas: original.shlokas!.map((s) => ({ ...s, meaning: "नेपाली अर्थ" })),
  };
  const shown = groundScripture(translated, original, "ne");
  assert.equal(shown.shlokas![0].meaning, "नेपाली अर्थ");
  assert.equal(shown.scriptureNote, translate("ne", "fallback.scriptureNote"));

  const oldOriginal = {
    ...original,
    shlokas: original.shlokas!.map((s) => ({ ...s, meaning: "A wrong gloss" })),
  };
  assert.equal(
    groundScripture(translated, oldOriginal, "ne").shlokas![0].meaning,
    original.shlokas![0].meaning,
  );
});

test("general readings are returned untouched", () => {
  const general = normalizeInterpretation(fixture);
  assert.equal(groundScripture(general, general, "en"), general);
});
