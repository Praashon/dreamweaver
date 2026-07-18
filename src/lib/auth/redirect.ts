/** Only allow application destinations, never external URLs or auth loops. */
export function getAuthRedirect(value: string | null | undefined): string {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    /[\\\s]/.test(value)
  ) {
    return "/dream";
  }
  try {
    const url = new URL(value, "https://app.invalid");
    if (
      url.origin !== "https://app.invalid" ||
      !/^\/(dream|dashboard|settings)(\/|$)/.test(url.pathname)
    ) {
      return "/dream";
    }
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return "/dream";
  }
}

export function getAuthCallbackURLs(origin: string, redirectTo: string) {
  const destination = getAuthRedirect(redirectTo);
  const callback = new URL("/auth/callback", origin);
  callback.searchParams.set("redirect", destination);
  const errorCallback = new URL("/sign-in", origin);
  errorCallback.searchParams.set("redirect", destination);
  return {
    callbackURL: callback.href,
    newUserCallbackURL: callback.href,
    errorCallbackURL: errorCallback.href,
  };
}
