export abstract class AbstractError extends Error {
  abstract readonly code: string;
  abstract readonly statusCode: number;
  readonly context?: Record<string, unknown>;

  constructor(message: string, context?: Record<string, unknown>) {
    super(message);
    this.context = context;
    this.name = this.constructor.name;
  }
}

export class ValidationError extends AbstractError {
  readonly code = "VALIDATION_ERROR";
  readonly statusCode = 400;
}

export class NotFoundError extends AbstractError {
  readonly code = "NOT_FOUND_ERROR";
  readonly statusCode = 404;
}

export class UnauthorizedError extends AbstractError {
  readonly code = "UNAUTHORIZED_ERROR";
  readonly statusCode = 401;
}

export class AuthenticationError extends AbstractError {
  readonly code = "AUTHENTICATION_ERROR";
  readonly statusCode = 401;
}

export class DatabaseError extends AbstractError {
  readonly code = "DATABASE_ERROR";
  readonly statusCode = 500;
}

export class UnexpectedError extends AbstractError {
  readonly code = "UNEXPECTED_ERROR";
  readonly statusCode = 500;
}
