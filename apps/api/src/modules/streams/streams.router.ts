import { Router } from 'express';
import { getLiveStreams, getStreamByUsername, updateMyStream, webhookPublish, webhookUnpublish } from './streams.controller';
import { requireAuth } from '../../middleware/auth.middleware';

const router = Router();

router.get('/', getLiveStreams);
router.post('/webhook/publish', webhookPublish);
router.post('/webhook/unpublish', webhookUnpublish);
router.patch('/me', requireAuth, updateMyStream);
router.get('/:username', getStreamByUsername);

export default router;
