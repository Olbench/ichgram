import type { Request, Response } from 'express';
import { User } from '../models/UserModel.js';
import { generateToken } from '../config/jwt.js';
import type { AuthRequest } from '../middlewares/authMiddleware.js';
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
                fullName: user.fullName,
                bio: user.bio,
                avatar: user.avatar,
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
                fullName: user.fullName,
                bio: user.bio,
                avatar: user.avatar,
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

export const forgotPassword = async (req: Request, res: Response): Promise<void> => {
    try {
        const { identifier } = req.body;

        if (!identifier) {
            sendError(res, 'Email or username is required', 400, 'MISSING_IDENTIFIER');
            return;
        }

        // Find user by email or username
        const user = await User.findOne({
            $or: [{ email: identifier }, { username: identifier }]
        }).select('+resetPasswordToken +resetPasswordExpire');

        if (!user) {
            // Don't reveal if user exists or not for security
            sendSuccess(res, { message: 'If an account exists, a reset link will be sent' });
            return;
        }

        // Generate reset token
        const resetToken = user.generateResetToken();
        await user.save();

        // In a real app, send email here with resetToken
        // For now, we'll just return the token (ONLY FOR DEVELOPMENT)
        sendSuccess(res, {
            message: 'Password reset token generated',
            resetToken, // Remove this in production
            email: user.email
        });
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};

export const resetPassword = async (req: Request, res: Response): Promise<void> => {
    try {
        const { token, newPassword } = req.body;

        if (!token || !newPassword) {
            sendError(res, 'Token and new password are required', 400, 'MISSING_FIELDS');
            return;
        }

        if (newPassword.length < 6) {
            sendError(res, 'Password must be at least 6 characters', 400, 'INVALID_PASSWORD');
            return;
        }

        // Find user with valid reset token
        const users = await User.find({
            resetPasswordExpire: { $gt: Date.now() }
        }).select('+resetPasswordToken +resetPasswordExpire');

        let user = null;
        for (const u of users) {
            if (u.resetPasswordToken && await import('bcryptjs').then(bcrypt => bcrypt.default.compare(token, u.resetPasswordToken!))) {
                user = u;
                break;
            }
        }

        if (!user) {
            sendError(res, 'Invalid or expired reset token', 400, 'INVALID_TOKEN');
            return;
        }

        // Update password and clear reset fields atomically.
        user.password = newPassword;
        await user.save();
        await User.updateOne(
            { _id: user._id },
            { $unset: { resetPasswordToken: 1, resetPasswordExpire: 1 } }
        );

        sendSuccess(res, {
            message: 'Password reset successful',
            token: generateToken(String(user._id))
        });
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};
