// Reject browser requests from a different origin. Requests with no Origin are
// allowed for non-browser clients; authentication is still required separately.
export function hasSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const url = new URL(origin);
    const host = request.headers.get("host");
    return (url.protocol === "https:" || url.protocol === "http:") && !!host && url.host.toLowerCase() === host.toLowerCase();
  } catch {
    return false;
  }
}
