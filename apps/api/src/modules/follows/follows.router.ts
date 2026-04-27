import { Router } from 'express';
import { follow, unfollow, getMyFollows, getFollowStatus } from './follows.controller';
import { requireAuth } from '../../middleware/auth.middleware';

const router = Router();

router.get('/me', requireAuth, getMyFollows);
router.get('/:username/status', requireAuth, getFollowStatus);
router.post('/:username', requireAuth, follow);
router.delete('/:username', requireAuth, unfollow);

export default router;
