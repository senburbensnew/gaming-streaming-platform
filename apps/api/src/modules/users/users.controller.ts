import type { Request, Response, NextFunction } from 'express';
import * as usersService from './users.service';

export async function getProfile(req: Request, res: Response, next: NextFunction) {
  try {
    const profile = await usersService.getUserProfile(req.params.username);
    res.json(profile);
  } catch (err) {
    next(err);
  }
}

export async function updateMe(req: Request, res: Response, next: NextFunction) {
  try {
    const { displayName, bio, avatarUrl } = req.body;
    const user = await usersService.updateMe(req.user!.sub, { displayName, bio, avatarUrl });
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

export async function getStreamKey(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await usersService.getStreamKey(req.user!.sub);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function regenerateStreamKey(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await usersService.regenerateStreamKey(req.user!.sub);
    res.json(result);
  } catch (err) {
    next(err);
  }
}
