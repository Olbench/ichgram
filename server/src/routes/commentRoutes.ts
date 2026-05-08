import { Router } from 'express';
import { deleteComment, toggleCommentLike } from '../controllers/commentController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = Router();

// Удаление комментария
router.delete('/:id', protect, deleteComment);

// Лайк комментария
router.post('/:id/like', protect, toggleCommentLike);

export default router;
