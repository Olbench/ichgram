import { Router } from 'express';
import { getFollowers, getFollowing, getFollowStatus, toggleFollow } from '../controllers/followController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = Router();

router.post('/:userId/toggle', protect, toggleFollow);
router.get('/:userId/followers', getFollowers);
router.get('/:userId/following', getFollowing);
router.get('/:userId/status', protect, getFollowStatus);

export default router;
