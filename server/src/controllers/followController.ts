import type { Response } from 'express';
import { Types } from 'mongoose';
import { Follow } from '../models/FollowModel.js';
import { User } from '../models/UserModel.js';
import type { AuthRequest } from '../middlewares/authMiddleware.js';
import { getErrorMessage } from '../utils/error.js';
import { sendError, sendSuccess } from '../utils/response.js';

export const toggleFollow = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const rawUserId = req.params.userId;

        if (!req.user) {
            sendError(res, 'Not authorized', 401, 'UNAUTHORIZED');
            return;
        }

        if (typeof rawUserId !== 'string') {
            sendError(res, 'Invalid user id', 400, 'INVALID_ID');
            return;
        }

        const userId = rawUserId;

        if (!Types.ObjectId.isValid(userId)) {
            sendError(res, 'Invalid user id', 400, 'INVALID_ID');
            return;
        }

        if (req.user._id.toString() === userId) {
            sendError(res, 'You cannot follow yourself', 400, 'VALIDATION_ERROR');
            return;
        }

        const targetUser = await User.findById(userId);
        if (!targetUser) {
            sendError(res, 'User not found', 404, 'USER_NOT_FOUND');
            return;
        }

        const existingFollow = await Follow.findOne({
            follower: req.user._id,
            following: userId,
        });

        if (existingFollow) {
            await existingFollow.deleteOne();
            sendSuccess(res, { following: false });
            return;
        }

        await Follow.create({
            follower: req.user._id,
            following: userId,
        });

        // Create notification
        const { createNotification } = await import('./notificationController.js');
        await createNotification(
            userId,
            'follow',
            `${req.user.username} started following you`,
            req.user._id.toString()
        );

        sendSuccess(res, { following: true });
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};

export const getFollowers = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const rawUserId = req.params.userId;

        if (typeof rawUserId !== 'string') {
            sendError(res, 'Invalid user id', 400, 'INVALID_ID');
            return;
        }

        const userId = rawUserId;

        if (!Types.ObjectId.isValid(userId)) {
            sendError(res, 'Invalid user id', 400, 'INVALID_ID');
            return;
        }

        const followers = await Follow.find({ following: userId })
            .populate('follower', '_id username fullName avatar')
            .sort({ createdAt: -1 });

        sendSuccess(res, followers.map((entry) => entry.follower));
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};

export const getFollowing = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const rawUserId = req.params.userId;

        if (typeof rawUserId !== 'string') {
            sendError(res, 'Invalid user id', 400, 'INVALID_ID');
            return;
        }

        const userId = rawUserId;

        if (!Types.ObjectId.isValid(userId)) {
            sendError(res, 'Invalid user id', 400, 'INVALID_ID');
            return;
        }

        const following = await Follow.find({ follower: userId })
            .populate('following', '_id username fullName avatar')
            .sort({ createdAt: -1 });

        sendSuccess(res, following.map((entry) => entry.following));
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};

export const getFollowStatus = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const rawUserId = req.params.userId;

        if (!req.user) {
            sendError(res, 'Not authorized', 401, 'UNAUTHORIZED');
            return;
        }

        if (typeof rawUserId !== 'string') {
            sendError(res, 'Invalid user id', 400, 'INVALID_ID');
            return;
        }

        const userId = rawUserId;

        if (!Types.ObjectId.isValid(userId)) {
            sendError(res, 'Invalid user id', 400, 'INVALID_ID');
            return;
        }

        const [isFollowing, followersCount, followingCount] = await Promise.all([
            Follow.exists({ follower: req.user._id, following: userId }),
            Follow.countDocuments({ following: userId }),
            Follow.countDocuments({ follower: userId }),
        ]);

        sendSuccess(res, {
            isFollowing: Boolean(isFollowing),
            followersCount,
            followingCount,
        });
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};
