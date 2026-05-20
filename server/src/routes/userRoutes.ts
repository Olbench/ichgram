import { Router } from 'express';
import { updateProfile, getUserByUsername, updateAvatar, getUsersList } from '../controllers/userController.js';
import { getUserPosts } from '../controllers/postController.js';
import { optionalProtect, protect } from '../middlewares/authMiddleware.js';
import { upload } from '../middlewares/uploadMiddleware.js';
import { validateUpdateProfile } from '../middlewares/validationMiddleware.js';

const router = Router();

router.get('/', protect, getUsersList);

// Обновление профиля - защищенный маршрут
router.put('/profile', protect, validateUpdateProfile, updateProfile);

// Загрузка аватара
router.post('/avatar', protect, upload.single('image'), updateAvatar);

// Explicit username routes to avoid dynamic path ambiguity.
router.get('/by-username/:username/posts', optionalProtect, getUserPosts);
router.get('/by-username/:username', optionalProtect, getUserByUsername);

// Backward-compatible routes.
router.get('/:username/posts', optionalProtect, getUserPosts);
router.get('/:username', optionalProtect, getUserByUsername);

export default router;
