import type { Response } from 'express';
import { User } from '../models/UserModel.js';
import type { AuthRequest } from '../middlewares/authMiddleware.ts';

/**
 * @desc    Обновить профиль пользователя (текстовые поля)
 * @route   PUT /api/users/profile
 * @access  Private
 */
export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const user = await User.findById(req.user?._id);

        if (user) {
            if (req.body.username !== undefined) {
                user.username = req.body.username;
            }

            if (req.body.fullName !== undefined) {
                user.fullName = req.body.fullName;
            }

            if (req.body.bio !== undefined) {
                user.bio = req.body.bio;
            }
            
            // Если email меняется, стоит помнить, что он уникален (тут можно добавить проверку)
            if (req.body.email) {
                user.email = req.body.email;
            }

            const updatedUser = await user.save();

            res.json({
                _id: updatedUser._id,
                username: updatedUser.username,
                email: updatedUser.email,
                fullName: updatedUser.fullName,
                bio: updatedUser.bio,
                avatar: updatedUser.avatar,
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error: any) {
        // Если ошибка дубликата (например, такой username уже занят)
        if (error.code === 11000) {
            res.status(400).json({ message: 'Username or Email already exists' });
            return;
        }
        res.status(500).json({ message: error.message });
    }
};

/**
 * @desc    Получить профиль любого пользователя по username
 * @route   GET /api/users/:username
 * @access  Public
 */
export const getUserByUsername = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { username } = req.params;

        // Проверяем, что username передан
        if (!username) {
            res.status(400).json({ message: 'Username is required' });
            return;
        }

        const user = await User.findOne({ username });

        if (user) {
            res.json(user);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

/**
 * @desc    Получить список пользователей
 * @route   GET /api/users
 * @access  Private
 */
export const getUsersList = async (_req: AuthRequest, res: Response): Promise<void> => {
    try {
        const users = await User.find({}, '_id username fullName avatar').sort({ createdAt: -1 });
        res.json(users);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

/**
 * @desc    Загрузить аватар пользователя
 * @route   POST /api/users/avatar
 * @access  Private
 */
export const updateAvatar = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.file) {
            res.status(400).json({ message: 'Please upload an image' });
            return;
        }

        const user = await User.findById(req.user?._id);

        if (user) {
            // URL изображения из Cloudinary
            user.avatar = (req.file as any).path; 
            const updatedUser = await user.save();

            res.json({
                _id: updatedUser._id,
                avatar: updatedUser.avatar,
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
