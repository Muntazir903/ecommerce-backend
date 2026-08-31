# Error Handling Architecture

This document explains the simplified error handling architecture for the MegaMart backend.

## Overview

The error handling system follows clean architecture principles with minimal complexity while maintaining production-ready functionality.

## Folder Structure

```
src/
├── middleware/
│   └── error-handler.ts       # Global error handler middleware
├── utils/
│   ├── ApiError.ts             # Custom error class for business errors
│   └── async-handler.ts        # Async route wrapper
├── shared/
│   └── httpStatus.ts           # HTTP status constants
└── app.ts                      # App configuration with error handler registration
```

## Components

### 1. ApiError Class (`src/utils/ApiError.ts`)

**Purpose**: Custom error class for business logic errors.

**Why it exists**: 
- Provides a standard way to throw business errors with HTTP status codes
- Distinguishes operational errors (expected) from programming errors (unexpected)
- Enables consistent error responses across the application

**Key features**:
- Extends native Error class
- Includes `statusCode` for HTTP response
- Includes `isOperational` flag to distinguish expected errors
- Proper stack trace capture for debugging

**Usage**:
```typescript
import { ApiError } from '../utils/ApiError.js';
import { HTTP_STATUS } from '../shared/httpStatus.js';

// In service layer
if (!user) {
  throw new ApiError(HTTP_STATUS.NOT_FOUND, 'User not found');
}

if (emailExists) {
  throw new ApiError(HTTP_STATUS.CONFLICT, 'Email already exists');
}
```

### 2. asyncHandler (`src/utils/async-handler.ts`)

**Purpose**: Wrapper for async route handlers to catch and forward errors.

**Why it exists**:
- Eliminates try-catch boilerplate in controllers
- Automatically forwards errors to Express error handling middleware
- Provides TypeScript support for typed request parameters

**Key features**:
- Simple 4-line implementation
- Catches any errors from async functions
- Forwards errors to Express's `next()` function
- Includes `asyncHandlerFn` for typed requests

**Usage**:
```typescript
import { asyncHandlerFn } from '../utils/async-handler.js';

export const getById = asyncHandlerFn(
  async (req: Request<{ id: number }>, res: Response) => {
    const product = await productService.getById(req.params.id);
    return res.status(200).json({ success: true, data: product });
  },
);
```

### 3. Global Error Handler (`src/middleware/error-handler.ts`)

**Purpose**: Central middleware to handle all errors and return consistent responses.

**Why it exists**:
- Single source of truth for error response formatting
- Handles different error types (ApiError, Prisma, unknown)
- Provides fallback for unhandled errors
- Ensures consistent JSON response structure

**Key features**:
- Handles `ApiError` instances (business errors)
- Handles Prisma database errors as fallback
- Handles validation errors
- Provides safe error messages in production
- Logs errors for debugging

**Error Response Format**:
```json
{
  "success": false,
  "statusCode": 404,
  "message": "User not found"
}
```

**Prisma Error Mapping**:
- `P2002` (Unique constraint) → 409 Conflict
- `P2025` (Record not found) → 404 Not Found
- `P2003` (Foreign key) → 400 Bad Request
- `P2014` (Relation violation) → 400 Bad Request

### 4. HTTP Status Constants (`src/shared/httpStatus.ts`)

**Purpose**: Centralized HTTP status codes.

**Why it exists**:
- Avoids magic numbers in code
- Provides type safety
- Easy to maintain and update

**Usage**:
```typescript
import { HTTP_STATUS } from '../shared/httpStatus.js';

throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Resource not found');
```

## Architecture Benefits

### Compared to Previous Implementation

**Before (Over-engineered)**:
- Multiple helper methods for every HTTP status code
- Complex error parsing logic scattered across files
- HttpErrorMessages class with many static methods
- Prisma error parsing in multiple places
- Inconsistent error responses

**After (Simplified)**:
- Single ApiError class for all business errors
- One global error handler middleware
- Minimal asyncHandler (4 lines)
- Prisma handling centralized in error handler
- Consistent JSON responses always
- Business errors thrown from service layer

### Key Improvements

1. **Simplicity**: Reduced from multiple files and classes to 4 focused components
2. **Maintainability**: Single source of truth for error handling
3. **Type Safety**: Full TypeScript support with proper types
4. **Consistency**: All errors return the same JSON structure
5. **Separation of Concerns**: 
   - Services throw business errors
   - Controllers don't handle errors
   - Middleware handles all error formatting
6. **Scalability**: Easy to add new error types or modify responses

## Usage Examples

### Service Layer

```typescript
import { prisma } from '../database/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { HTTP_STATUS } from '../shared/httpStatus.js';

const getById = async (id: number) => {
  const user = await prisma.user.findUnique({ where: { id } });
  
  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'User not found');
  }
  
  return user;
};

const create = async (dto: CreateUserDto) => {
  try {
    return await prisma.user.create({ data: dto });
  } catch (error: unknown) {
    // Optional: Handle specific Prisma errors before throwing
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        throw new ApiError(HTTP_STATUS.CONFLICT, 'Email already exists');
      }
    }
    throw error; // Let global handler handle other errors
  }
};
```

### Controller Layer

```typescript
import { asyncHandlerFn } from '../utils/async-handler.js';

export const getById = asyncHandlerFn(
  async (req: Request<{ id: number }>, res: Response) => {
    // No try-catch needed - asyncHandler handles it
    const user = await userService.getById(Number(req.params.id));
    
    return res.status(200).json({
      success: true,
      data: user,
    });
  },
);
```

### App Configuration

```typescript
import { errorHandler } from './middleware/error-handler.js';

// Register routes
app.use('/api', router);

// Global error handler (must be last)
app.use(errorHandler);
```

## Best Practices

1. **Throw meaningful errors from services**: Use ApiError for business logic errors
2. **Let Prisma errors fall through**: The global handler will catch them as fallback
3. **Don't catch errors in controllers**: Let asyncHandler forward them
4. **Use HTTP_STATUS constants**: Avoid magic numbers
5. **Keep error messages user-friendly**: Don't expose internal details in production
6. **Log errors appropriately**: The handler logs to console (use proper logging in production)

## Error Handling Flow

```
Service Layer
    ↓ (throws ApiError)
Controller Layer
    ↓ (asyncHandler catches)
Error Handler Middleware
    ↓ (formats response)
Client receives consistent JSON
```

## Testing

The architecture is testable at each layer:

```typescript
// Test service throws error
expect(async () => await userService.getById(999))
  .rejects.toThrow(ApiError);

// Test controller returns error response
const response = await request(app).get('/api/users/999');
expect(response.status).toBe(404);
expect(response.body).toEqual({
  success: false,
  statusCode: 404,
  message: 'User not found'
});
```

## Production Considerations

1. **Logging**: Replace `console.error` with proper logging service (Winston, Pino)
2. **Error details**: Hide stack traces in production (already implemented)
3. **Monitoring**: Integrate with error monitoring (Sentry, DataDog)
4. **Rate limiting**: Add rate limiting for error endpoints if needed

## Summary

This simplified error handling architecture provides:
- ✅ Clean, maintainable code
- ✅ Consistent error responses
- ✅ Type safety with TypeScript
- ✅ Separation of concerns
- ✅ Easy to test and extend
- ✅ Production-ready with proper fallbacks

The approach follows Express and TypeScript best practices while avoiding unnecessary complexity.
