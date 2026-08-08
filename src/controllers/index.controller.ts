import { Request, Response } from 'express';
import { ApiResponse } from '../utils/ApiResponse.js';

export const indexController = (req: Request, res: Response) => {
  res.json(new ApiResponse(true, 'Server is running'));
};
