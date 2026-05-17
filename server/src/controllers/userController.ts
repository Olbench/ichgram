import type { Response } from 'express';
import { User } from '../models/UserModel.js';
import type { AuthRequest } from '../middlewares/authMiddleware.ts';
import { getErrorMessage, isMongoDuplicateKeyError } from '../utils/error.js';
import { sendError, sendSuccess } from '../utils/response.js';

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

            sendSuccess(res, {
                _id: updatedUser._id,
                username: updatedUser.username,
                email: updatedUser.email,
                fullName: updatedUser.fullName,
                bio: updatedUser.bio,
                avatar: updatedUser.avatar,
            });
        } else {
            sendError(res, 'User not found', 404, 'USER_NOT_FOUND');
        }
    } catch (error: unknown) {
        // Если ошибка дубликата (например, такой username уже занят)
        if (isMongoDuplicateKeyError(error)) {
            sendError(res, 'Username or Email already exists', 400, 'DUPLICATE_KEY');
            return;
        }
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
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
            sendError(res, 'Username is required', 400, 'VALIDATION_ERROR');
            return;
        }

        const user = await User.findOne({ username });

        if (user) {
            sendSuccess(res, user);
        } else {
            sendError(res, 'User not found', 404, 'USER_NOT_FOUND');
        }
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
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
        sendSuccess(res, users);
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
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
            sendError(res, 'Please upload an image', 400, 'VALIDATION_ERROR');
            return;
        }

        const user = await User.findById(req.user?._id);

        if (user) {
            // URL изображения из Cloudinary
            user.avatar = req.file.path || '';
            const updatedUser = await user.save();

            sendSuccess(res, {
                _id: updatedUser._id,
                avatar: updatedUser.avatar,
            });
        } else {
            sendError(res, 'User not found', 404, 'USER_NOT_FOUND');
        }
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};
