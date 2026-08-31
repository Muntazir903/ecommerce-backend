import { ApiError } from '../utils/ApiError.js';
import { HTTP_STATUS } from '../shared/httpStatus.js';
import { validatePasswordStrength } from '../utils/password.js';
import { RegisterDto, LoginDto, ChangePasswordDto } from '../dto/auth.dto.js';

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePhone = (phone: string): boolean => {
  const phoneRegex = /^\+?[\d\s-()]{10,}$/;
  return phoneRegex.test(phone);
};

export const validateRegister = (data: RegisterDto): void => {
  const errors: Record<string, string[]> = {};

  if (!data.firstName || data.firstName.trim().length < 2) {
    errors.firstName = errors.firstName || [];
    errors.firstName.push('First name must be at least 2 characters');
  }

  if (!data.lastName || data.lastName.trim().length < 2) {
    errors.lastName = errors.lastName || [];
    errors.lastName.push('Last name must be at least 2 characters');
  }

  if (!data.email || !validateEmail(data.email)) {
    errors.email = errors.email || [];
    errors.email.push('Invalid email format');
  }

  if (!data.password) {
    errors.password = errors.password || [];
    errors.password.push('Password is required');
  } else {
    const passwordValidation = validatePasswordStrength(data.password);
    if (!passwordValidation.isValid) {
      errors.password = errors.password || [];
      errors.password.push(...passwordValidation.errors);
    }
  }

  if (data.phone && !validatePhone(data.phone)) {
    errors.phone = errors.phone || [];
    errors.phone.push('Invalid phone number format');
  }

  if (data.role && !['ADMIN', 'CUSTOMER'].includes(data.role)) {
    errors.role = errors.role || [];
    errors.role.push('Invalid role');
  }

  if (Object.keys(errors).length > 0) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, JSON.stringify({ errors }), true, 'VALIDATION_ERROR');
  }
};

export const validateLogin = (data: LoginDto): void => {
  const errors: string[] = [];

  if (!data.email || !validateEmail(data.email)) {
    errors.push('Invalid email format');
  }

  if (!data.password || data.password.length < 1) {
    errors.push('Password is required');
  }

  if (errors.length > 0) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, errors.join(', '));
  }
};

export const validateChangePassword = (data: ChangePasswordDto): void => {
  const errors: string[] = [];

  if (!data.oldPassword || data.oldPassword.length < 1) {
    errors.push('Old password is required');
  }

  if (!data.newPassword) {
    errors.push('New password is required');
  } else {
    const passwordValidation = validatePasswordStrength(data.newPassword);
    if (!passwordValidation.isValid) {
      errors.push(...passwordValidation.errors);
    }
  }

  if (data.oldPassword === data.newPassword) {
    errors.push('New password must be different from old password');
  }

  if (errors.length > 0) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, errors.join(', '));
  }
};

export const validateForgotPassword = (email: string): void => {
  const errors: string[] = [];

  if (!email || !validateEmail(email)) {
    errors.push('Invalid email format');
  }

  if (errors.length > 0) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, errors.join(', '));
  }
};

export const validateResetPassword = (
  token: string,
  newPassword: string,
): void => {
  const errors: string[] = [];

  if (!token || token.length < 1) {
    errors.push('Reset token is required');
  }

  if (!newPassword) {
    errors.push('New password is required');
  } else {
    const passwordValidation = validatePasswordStrength(newPassword);
    if (!passwordValidation.isValid) {
      errors.push(...passwordValidation.errors);
    }
  }

  if (errors.length > 0) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, errors.join(', '));
  }
};
