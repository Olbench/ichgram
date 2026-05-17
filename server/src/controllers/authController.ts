import type { Request, Response } from 'express';
import { User } from '../models/UserModel.js';
import { generateToken } from '../config/jwt.js';
import type { AuthRequest } from '../middlewares/authMiddleware.ts';
import { getErrorMessage } from '../utils/error.js';
import { sendError, sendSuccess } from '../utils/response.js';

export const registerUser = async (req: Request, res: Response): Promise<void> => {
    try {
        const { username, email, password, fullName } = req.body;

        const userExists = await User.findOne({ $or: [{ email }, { username }] });
        if (userExists) {
             sendError(res, 'User already exists', 400, 'USER_EXISTS');
             return;
        }

        const user = await User.create({
            username,
            email,
            password,
            fullName
        });

        if (user) {
            sendSuccess(res, {
                _id: user._id,
                username: user.username,
                email: user.email,
                token: generateToken(String(user._id))
            }, 201);
        } else {
            sendError(res, 'Invalid user data', 400, 'INVALID_USER_DATA');
        }
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};

export const loginUser = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email }).select('+password');

        if (user && (await user.comparePassword(password))) {
            sendSuccess(res, {
                _id: user._id,
                username: user.username,
                email: user.email,
                token: generateToken(String(user._id))
            });
        } else {
            sendError(res, 'Invalid email or password', 401, 'INVALID_CREDENTIALS');
        }
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};

export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            sendError(res, 'Not authorized', 401, 'UNAUTHORIZED');
            return;
        }

        const user = await User.findById(req.user._id);

        if (user) {
            sendSuccess(res, {
                _id: user._id,
                username: user.username,
                email: user.email,
                fullName: user.fullName,
                bio: user.bio,
                avatar: user.avatar
            });
        } else {
            sendError(res, 'User not found', 404, 'USER_NOT_FOUND');
        }
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};
