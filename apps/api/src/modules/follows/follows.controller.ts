import type { Request, Response, NextFunction } from 'express';
import * as followsService from './follows.service';

export async function follow(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await followsService.follow(req.user!.sub, req.params.username);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function unfollow(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await followsService.unfollow(req.user!.sub, req.params.username);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getMyFollows(req: Request, res: Response, next: NextFunction) {
  try {
    const follows = await followsService.getMyFollows(req.user!.sub);
    res.json({ follows });
  } catch (err) {
    next(err);
  }
}

export async function getFollowStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await followsService.getFollowStatus(req.user!.sub, req.params.username);
    res.json(result);
  } catch (err) {
    next(err);
  }
}
