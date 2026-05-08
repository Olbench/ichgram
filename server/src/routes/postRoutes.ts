import { Router } from 'express';
import multer from 'multer';
import { createPost, getAllPosts, deletePost } from '../controllers/postController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = Router();

// Настраиваем multer на работу с памятью (для получения buffer)
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Маршруты
router.post('/', protect, upload.single('image'), createPost);
router.get('/', getAllPosts);
router.delete('/:id', protect, deletePost);

export default router;
