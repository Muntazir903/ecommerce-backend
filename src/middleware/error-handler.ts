import { Request, Response, NextFunction } from 'express';
import { Prisma } from '../generated/client/index.js';
import { ApiError } from '../utils/ApiError.js';

interface ErrorResponse {
  success: false;
  statusCode: number;
  message: string;
  errors?: any;
}

const handlePrismaError = (error: Prisma.PrismaClientKnownRequestError): ErrorResponse => {
  const statusCode = getPrismaStatusCode(error.code);
  const message = getPrismaErrorMessage(error);

  return {
    success: false,
    statusCode,
    message,
  };
};

const getPrismaStatusCode = (code: string): number => {
  switch (code) {
    case 'P2002':
      return 409; // Conflict - unique constraint violation
    case 'P2025':
      return 404; // Not found - record not found
    case 'P2003':
      return 400; // Bad request - foreign key constraint
    case 'P2014':
      return 400; // Bad request - relation violation
    default:
      return 500; // Internal server error
  }
};

const getPrismaErrorMessage = (error: Prisma.PrismaClientKnownRequestError): string => {
  switch (error.code) {
    case 'P2002':
      const target = (error.meta?.target as string[])?.join(', ') || 'field';
      return `${target} already exists`;
    case 'P2025':
      return 'Record not found';
    case 'P2003':
      return 'Related record not found';
    case 'P2014':
      return 'The change would violate a required relation';
    default:
      return 'Database error occurred';
  }
};

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  // Log error for debugging (in production, use proper logging service)
  console.error('Error:', err);

  let errorResponse: ErrorResponse;

  // Handle ApiError (business errors)
  if (err instanceof ApiError) {
    errorResponse = {
      success: false,
      statusCode: err.statusCode,
      message: err.message,
    };

    // If it's a validation error, parse the field-specific errors
    if (err.errorCode === 'VALIDATION_ERROR') {
      try {
        const parsedErrors = JSON.parse(err.message);
        if (parsedErrors.errors) {
          errorResponse.errors = parsedErrors.errors;
          errorResponse.message = 'Validation failed';
        }
      } catch (e) {
        // If parsing fails, keep the original message
      }
    }
  }
  // Handle Prisma errors (fallback)
  else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    errorResponse = handlePrismaError(err);
  }
  // Handle Prisma validation errors
  else if (err instanceof Prisma.PrismaClientValidationError) {
    errorResponse = {
      success: false,
      statusCode: 400,
      message: 'Invalid data provided',
    };
  }
  // Handle unknown errors
  else {
    errorResponse = {
      success: false,
      statusCode: 500,
      message: process.env.NODE_ENV === 'production' 
        ? 'Internal server error' 
        : err.message || 'Something went wrong',
    };
  }

  res.status(errorResponse.statusCode).json(errorResponse);
};
