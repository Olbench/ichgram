import { Router } from 'express';
import multer from 'multer';
import { createPost, getAllPosts, deletePost, getPostById, togglePostLike } from '../controllers/postController.js';
import { addComment, getPostComments } from '../controllers/commentController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { validateAddComment, validateCreatePost } from '../middlewares/validationMiddleware.js';

const router = Router();

// Настраиваем multer на работу с памятью (для получения buffer)
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Маршруты
router.post('/', protect, upload.single('image'), validateCreatePost, createPost);
router.get('/', getAllPosts);
router.get('/:id', getPostById);
router.post('/:id/like', protect, togglePostLike);
router.post('/:postId/comments', protect, validateAddComment, addComment);
router.get('/:postId/comments', getPostComments);
router.delete('/:id', protect, deletePost);

export default router;
