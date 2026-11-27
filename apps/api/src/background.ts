import { computeMatches } from "@vento/core";

/** Recomputes matches without blocking the response. The API runs as a long-lived Node process. */
export function recomputeMatchesInBackground(userId: string): void {
  computeMatches(userId).catch((error: unknown) => {
    console.error(`computeMatches failed for user ${userId}`, error);
  });
}
