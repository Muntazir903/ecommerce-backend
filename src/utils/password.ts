import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { ApiError } from './ApiError.js';
import { HTTP_STATUS } from '../shared/httpStatus.js';

const SALT_ROUNDS = 10;

export const hashPassword = async (password: string): Promise<string> => {
  if (!password) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Password is required');
  }

  if (password.length < 6) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Password must be at least 6 characters');
  }

  return bcrypt.hash(password, SALT_ROUNDS);
};

export const comparePassword = async (
  plainPassword: string,
  hashedPassword: string,
): Promise<boolean> => {
  if (!plainPassword || !hashedPassword) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Password and hash are required');
  }

  return bcrypt.compare(plainPassword, hashedPassword);
};

export const validatePasswordStrength = (password: string): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!password) {
    errors.push('Password is required');
    return { isValid: false, errors };
  }

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters');
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }

  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }

  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }

  if (!/[^A-Za-z0-9]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const generateResetToken = (): string => {
  return crypto.randomBytes(32).toString('hex');
};

export const hashResetToken = async (token: string): Promise<string> => {
  return bcrypt.hash(token, SALT_ROUNDS);
};

export const verifyResetToken = async (
  token: string,
  hashedToken: string,
): Promise<boolean> => {
  return bcrypt.compare(token, hashedToken);
};
