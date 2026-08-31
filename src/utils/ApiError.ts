export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public isOperational = true,
    public errorCode?: string,
  ) {
    super(message);

    this.name = "ApiError";
    Error.captureStackTrace(this, this.constructor);
  }
}