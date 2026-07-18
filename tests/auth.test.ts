import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { NextRequest } from "next/server";
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import {
  NEON_AUTH_SESSION_CHALLENGE_COOKIE_NAME,
  NEON_AUTH_SESSION_COOKIE_NAME,
} from "@neondatabase/auth/server";
import { getAuthCallbackURLs, getAuthRedirect } from "../src/lib/auth/redirect";

process.env.NEON_AUTH_BASE_URL = "https://auth.example.test/neondb/auth";
process.env.NEON_AUTH_COOKIE_SECRET =
  "test-only-cookie-secret-with-at-least-32-characters";

const originalFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = originalFetch;
});

test("rejects external destinations, auth loops, and URL normalization escapes", () => {
  for (const target of [
    null,
    "https://evil.test",
    "//evil.test",
    "/\\evil.test",
    "javascript:alert(1)",
    "/sign-in",
    "/auth/callback",
    "/dream/../../sign-in",
    "/dream/%2e%2e/sign-in",
    "/settings-evil",
  ]) {
    assert.equal(getAuthRedirect(target), "/dream");
  }
  assert.equal(
    getAuthRedirect("/dashboard?favorites=true#saved"),
    "/dashboard?favorites=true#saved",
  );
  assert.equal(getAuthRedirect("/dream/123"), "/dream/123");
});

test("OAuth and email links use absolute callbacks on the initiating localhost origin", () => {
  const urls = getAuthCallbackURLs("http://localhost:3001", "/settings");
  const callback = new URL(urls.callbackURL);
  assert.equal(callback.origin, "http://localhost:3001");
  assert.equal(callback.pathname, "/auth/callback");
  assert.equal(callback.searchParams.get("redirect"), "/settings");
  assert.equal(urls.newUserCallbackURL, urls.callbackURL);
  assert.equal(new URL(urls.errorCallbackURL).pathname, "/sign-in");
});

test("proxy matches callbacks and protected routes, while leaving public pages accessible", async () => {
  const { config } = await import("../src/proxy");
  for (const url of [
    "/auth/callback",
    "/dream",
    "/dream/123",
    "/dashboard",
    "/settings",
  ]) {
    assert.equal(
      unstable_doesMiddlewareMatch({ config, nextConfig: {}, url }),
      true,
      url,
    );
  }
  for (const url of [
    "/",
    "/sign-in",
    "/api/auth/sign-in/social",
    "/icon.svg",
  ]) {
    assert.equal(
      unstable_doesMiddlewareMatch({ config, nextConfig: {}, url }),
      false,
      url,
    );
  }
});

test("unauthenticated protected requests preserve the intended destination", async () => {
  const { default: proxy } = await import("../src/proxy");
  const response = await proxy(
    new NextRequest("http://localhost:3000/dashboard?favorites=true"),
  );
  assert.ok(response);
  const location = new URL(response.headers.get("location")!);
  assert.equal(location.pathname, "/sign-in");
  assert.equal(
    location.searchParams.get("redirect"),
    "/dashboard?favorites=true",
  );
});

test("OAuth verifier is exchanged into cookies before a protected page is reached", async () => {
  const { default: proxy } = await import("../src/proxy");
  const now = new Date().toISOString();
  const session = {
    session: {
      id: "test-session",
      userId: "test-user",
      token: "test-token",
      createdAt: now,
      updatedAt: now,
      expiresAt: new Date(Date.now() + 3600000).toISOString(),
    },
    user: {
      id: "test-user",
      email: "user@example.test",
      name: "Test",
      emailVerified: true,
      createdAt: now,
      updatedAt: now,
    },
  };
  const requests: string[] = [];
  globalThis.fetch = async (input) => {
    requests.push(String(input));
    return Response.json(session, {
      headers: {
        "Set-Cookie": `${NEON_AUTH_SESSION_COOKIE_NAME}=test-token; Path=/; HttpOnly; Secure; SameSite=Lax`,
      },
    });
  };
  const response = await proxy(
    new NextRequest(
      "http://localhost:3000/auth/callback?redirect=%2Fsettings&neon_auth_session_verifier=test-verifier",
      {
        headers: {
          cookie: `${NEON_AUTH_SESSION_CHALLENGE_COOKIE_NAME}=test-challenge`,
        },
      },
    ),
  );
  assert.ok(response);
  assert.equal(response.status, 307);
  const location = new URL(response.headers.get("location")!);
  assert.equal(location.pathname, "/auth/callback");
  assert.equal(location.searchParams.get("redirect"), "/settings");
  assert.equal(location.searchParams.has("neon_auth_session_verifier"), false);
  assert.ok(
    response.headers
      .getSetCookie()
      .some((cookie) => cookie.startsWith(`${NEON_AUTH_SESSION_COOKIE_NAME}=`)),
  );
  assert.ok(
    requests.some(
      (url) =>
        url.includes("get-session") &&
        url.includes("neon_auth_session_verifier=test-verifier"),
    ),
  );
});

test("missing callback cookies reach the recovery page instead of a sign-in redirect", async () => {
  const { default: proxy } = await import("../src/proxy");
  const response = await proxy(
    new NextRequest(
      "http://localhost:3000/auth/callback?neon_auth_session_verifier=expired",
    ),
  );
  assert.ok(response);
  assert.equal(response.headers.has("location"), false);
  assert.equal(response.headers.get("x-middleware-next"), "1");
});
