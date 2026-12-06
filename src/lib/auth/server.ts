import { createNeonAuth, type NeonAuth } from "@neondatabase/auth/next/server";

let cachedAuth: NeonAuth | undefined;

/**
 * Neon Auth (Managed Better Auth), initialized lazily on first runtime use so
 * `next build` can evaluate route modules without env vars present.
 * Users live in the neon_auth schema; no auth tables are managed by this app.
 */
export function getAuth(): NeonAuth {
  if (!cachedAuth) {
    cachedAuth = createNeonAuth({
      baseUrl: process.env.NEON_AUTH_BASE_URL!,
      cookies: {
        secret: process.env.NEON_AUTH_COOKIE_SECRET!,
      },
    });
  }
  return cachedAuth;
}

type RouteHandlers = ReturnType<NeonAuth["handler"]>;
type HandlerFn = RouteHandlers["GET"];

export const auth: NeonAuth = new Proxy({} as NeonAuth, {
  get(_target, prop) {
    if (prop === "handler") {
      return (): RouteHandlers => {
        const invoke =
          (method: keyof RouteHandlers): HandlerFn =>
          (request, context) =>
            getAuth().handler()[method](request, context);
        return {
          GET: invoke("GET"),
          POST: invoke("POST"),
          PUT: invoke("PUT"),
          DELETE: invoke("DELETE"),
          PATCH: invoke("PATCH"),
        };
      };
    }
    const instance = getAuth();
    const value = Reflect.get(instance, prop, instance);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});
