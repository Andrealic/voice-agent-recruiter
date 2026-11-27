export function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}`);
  return value;
}

export function envInt(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const value = Number.parseInt(raw, 10);
  if (Number.isNaN(value)) throw new Error(`Environment variable ${name} is not an integer: ${raw}`);
  return value;
}

/** Minimum match score that enables the "Chiamami" button. */
export const matchThreshold = () => envInt("MATCH_THRESHOLD", 70);

/** Maximum voice calls a user can start per UTC day. */
export const maxCallsPerDay = () => envInt("MAX_CALLS_PER_DAY", 5);
