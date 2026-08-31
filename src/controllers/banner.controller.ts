import { Request, Response } from 'express';

import { asyncHandler } from '../utils/async-handler.js';
import { bannerService } from '../services/banner.service.js';

export const getAll = asyncHandler(
  async (_req: Request, res: Response) => {
    const banners = await bannerService.getAll();

    return res.status(200).json({
      success: true,
      data: banners,
    });
  },
);

export const getById = asyncHandler(
  async (req: Request<{ id: string }>, res: Response) => {
    const banner = await bannerService.getById(req.params.id);

    return res.status(200).json({
      success: true,
      data: banner,
    });
  },
);

export const create = asyncHandler(
  async (req: Request<{}, {}, any>, res: Response) => {
    const banner = await bannerService.create(req.body);

    return res.status(201).json({
      success: true,
      data: banner,
    });
  },
);

export const update = asyncHandler(
  async (req: Request<any, {}, any>, res: Response) => {
    const banner = await bannerService.update(req.params.id, req.body);

    return res.status(200).json({
      success: true,
      data: banner,
    });
  },
);

export const remove = asyncHandler(
  async (req: Request<any>, res: Response) => {
    await bannerService.remove(req.params.id);

    return res.sendStatus(204);
  },
);

export const bannerController = {
  getAll,
  getById,
  create,
  update,
  remove,
};
