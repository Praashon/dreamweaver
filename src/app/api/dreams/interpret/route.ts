import { getCurrentUser } from "@/lib/auth/guard";
import { interpretForUser } from "@/lib/ai/interpret";
import { InterpretationError } from "@/lib/ai/generate";
import { withDeadline } from "@/lib/ai/deadline";
import type { InterpretFailure } from "@/lib/ai/errors";
import { getT } from "@/lib/i18n/server";

const isDev = process.env.NODE_ENV !== "production";

function failure(body: InterpretFailure, status: number) {
  return Response.json(
    { ...body, detail: isDev ? body.detail : undefined },
    { status },
  );
}

export const runtime = "nodejs";
export const maxDuration = 90;

export async function POST(request: Request) {
  const { t, locale } = await getT();
  // Cookie-authenticated mutation: reject cross-origin browser requests.
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) {
    return failure(
      { ok: false, error: t("err.crossOrigin") },
      403,
    );
  }
  try {
    return await withDeadline(
      async (signal) => {
        const user = await getCurrentUser();
        if (!user)
          return failure(
            {
              ok: false,
              error: t("err.session"),
              code: "session",
            },
            401,
          );
        const input = await request.json().catch(() => null);
        const result = await interpretForUser(user.id, input, signal, locale);
        return Response.json(result);
      },
      75_000,
      request.signal,
    );
  } catch (error) {
    if (error instanceof InterpretationError) {
      return failure(
        {
          ok: false,
          error: error.message,
          code: error.code,
          detail: error.detail,
        },
        error.status,
      );
    }
    const timedOut =
      error instanceof Error &&
      ["TimeoutError", "AbortError"].includes(error.name);
    return failure(
      {
        ok: false,
        error: timedOut
          ? t("err.timeout")
          : t("err.unknown"),
        code: timedOut ? "timeout" : "unknown",
        detail: error instanceof Error ? error.message : undefined,
      },
      timedOut ? 504 : 500,
    );
  }
}
