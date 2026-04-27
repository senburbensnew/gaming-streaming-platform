import type { Request, Response, NextFunction } from 'express';
import * as categoriesService from './categories.service';

export async function getAllCategories(req: Request, res: Response, next: NextFunction) {
  try {
    const categories = await categoriesService.getAllCategories();
    res.json({ categories });
  } catch (err) {
    next(err);
  }
}

export async function getCategoryBySlug(req: Request, res: Response, next: NextFunction) {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(50, parseInt(req.query.limit as string) || 20);
    const result = await categoriesService.getCategoryBySlug(req.params.slug, page, limit);
    res.json(result);
  } catch (err) {
    next(err);
  }
}
