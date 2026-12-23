import type { H3Event } from "h3";

/**
 * Let browsers reuse curated content for a few minutes, since it only changes on deploy.
 * Call it after the lookup succeeds so errors are not cached. Off in dev so YAML edits show up right away.
 */
export function cacheContentResponse(event: H3Event) {
  if (import.meta.dev) return;
  setResponseHeader(event, "Cache-Control", "public, max-age=300");
}
