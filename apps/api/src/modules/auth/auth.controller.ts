import type { Request, Response, NextFunction } from 'express';
import * as authService from './auth.service';
import { registerSchema, loginSchema, refreshSchema } from './auth.schema';
import { AppError } from '../../middleware/error.middleware';

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const body = registerSchema.safeParse(req.body);
    if (!body.success) {
      return next(new AppError(400, body.error.errors[0].message));
    }
    const result = await authService.register(body.data.username, body.data.email, body.data.password);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const body = loginSchema.safeParse(req.body);
    if (!body.success) {
      return next(new AppError(400, 'Invalid email or password'));
    }
    const result = await authService.login(body.data.email, body.data.password);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function refresh(req: Request, res: Response, next: NextFunction) {
  try {
    const body = refreshSchema.safeParse(req.body);
    if (!body.success) {
      return next(new AppError(400, 'refreshToken is required'));
    }
    const result = await authService.refresh(body.data.refreshToken);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction) {
  try {
    const body = refreshSchema.safeParse(req.body);
    if (body.success) {
      await authService.logout(body.data.refreshToken);
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function me(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await authService.getMe(req.user!.sub);
    res.json({ user });
  } catch (err) {
    next(err);
  }
}
