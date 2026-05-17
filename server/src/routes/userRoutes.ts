import { Router } from 'express';
import { updateProfile, getUserByUsername, updateAvatar, getUsersList } from '../controllers/userController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { upload } from '../middlewares/uploadMiddleware.js';
import { validateUpdateProfile } from '../middlewares/validationMiddleware.js';

const router = Router();

router.get('/', protect, getUsersList);

// Обновление профиля - защищенный маршрут
router.put('/profile', protect, validateUpdateProfile, updateProfile);

// Загрузка аватара
router.post('/avatar', protect, upload.single('image'), updateAvatar);

// Получение профиля по никнейму - публичный маршрут
router.get('/:username', getUserByUsername);

export default router;
