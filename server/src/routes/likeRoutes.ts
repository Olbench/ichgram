import { Router } from 'express';
import { toggleLike } from '../controllers/likeController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = Router();

// Переключатель лайка (для постов и для комментариев)
router.post('/toggle', protect, toggleLike);

export default router;
