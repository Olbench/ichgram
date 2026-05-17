import { Router } from 'express';
import { toggleLike } from '../controllers/likeController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { validateToggleLikeBody } from '../middlewares/validationMiddleware.js';

const router = Router();

// Переключатель лайка (для постов и для комментариев)
router.post('/toggle', protect, validateToggleLikeBody, toggleLike);

export default router;
