import { Router } from 'express';
import { getProfile, updateMe, getStreamKey, regenerateStreamKey } from './users.controller';
import { requireAuth } from '../../middleware/auth.middleware';

const router = Router();

router.get('/me/stream-key', requireAuth, getStreamKey);
router.post('/me/regenerate-key', requireAuth, regenerateStreamKey);
router.patch('/me', requireAuth, updateMe);
router.get('/:username', getProfile);

export default router;
