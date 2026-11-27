/** Error with an HTTP status and a stable code that the API returns to the client. */
export class AppError extends Error {
  constructor(
    readonly status: 400 | 401 | 403 | 404 | 409 | 413 | 429,
    readonly code: string,
    message?: string,
  ) {
    super(message ?? code);
  }
}
