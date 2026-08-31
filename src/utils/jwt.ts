import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { ApiError } from './ApiError.js';
import { HTTP_STATUS } from '../shared/httpStatus.js';
import { JwtPayload } from '../types/auth.types.js';

const ACCESS_TOKEN_EXPIRY = '15m';
const REFRESH_TOKEN_EXPIRY = '7d';

export const generateAccessToken = (payload: Omit<JwtPayload, 'type'>): string => {
  return jwt.sign(
    {
      ...payload,
      type: 'access',
    },
    env.JWT_ACCESS_SECRET,
    {
      expiresIn: ACCESS_TOKEN_EXPIRY,
    },
  );
};

export const generateRefreshToken = (payload: Omit<JwtPayload, 'type'>): string => {
  return jwt.sign(
    {
      ...payload,
      type: 'refresh',
    },
    env.JWT_REFRESH_SECRET,
    {
      expiresIn: REFRESH_TOKEN_EXPIRY,
    },
  );
};

export const verifyAccessToken = (token: string): JwtPayload => {
  try {
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtPayload;

    if (decoded.type !== 'access') {
      throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid token type');
    }

    return decoded;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Access token expired');
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid access token');
    }
    throw error;
  }
};

export const verifyRefreshToken = (token: string): JwtPayload => {
  try {
    const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET) as JwtPayload;

    if (decoded.type !== 'refresh') {
      throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid token type');
    }

    return decoded;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Refresh token expired');
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid refresh token');
    }
    throw error;
  }
};

export const getTokenExpiry = (token: string): number => {
  const decoded = jwt.decode(token) as { exp: number };
  if (!decoded || !decoded.exp) {
    return 0;
  }
  return decoded.exp - Math.floor(Date.now() / 1000);
};
