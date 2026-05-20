import type { Response } from 'express';
import { Post } from '../models/PostModel.js';
import { Comment } from '../models/CommentModel.js';
import { Like } from '../models/LikeModel.js';
import type { AuthRequest } from '../middlewares/authMiddleware.js';
import { getErrorMessage } from '../utils/error.js';
import { sendError, sendSuccess } from '../utils/response.js';

interface LikeableTarget {
    likesCount: number;
    save: () => Promise<unknown>;
}

/**
 * @desc    Лайкнуть/Разлайкнуть сущность (Пост или Комментарий)
 * @route   POST /api/likes/toggle
 * @access  Private
 */
export const toggleLike = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { targetId, targetType } = req.body as { targetId?: string; targetType?: 'Post' | 'Comment' };
        const userId = req.user?._id;

        if (!userId) {
            sendError(res, 'Not authorized', 401, 'UNAUTHORIZED');
            return;
        }

        if (!targetId || !targetType || !['Post', 'Comment'].includes(targetType)) {
            sendError(res, 'Invalid targetId or targetType', 400, 'VALIDATION_ERROR');
            return;
        }

        // Проверяем существование цели
        let targetExists = false;
        if (targetType === 'Post') {
            targetExists = !!(await Post.findById(targetId));
        } else {
            targetExists = !!(await Comment.findById(targetId));
        }

        if (!targetExists) {
            sendError(res, `${targetType} not found`, 404, 'TARGET_NOT_FOUND');
            return;
        }

        const existingLike = await Like.findOne({
            user: userId,
            targetId,
            targetType
        });

        if (existingLike) {
            await existingLike.deleteOne();
            // Use atomic operation to decrement
            if (targetType === 'Post') {
                await Post.findByIdAndUpdate(targetId, { $inc: { likesCount: -1 } });
                const updatedPost = await Post.findById(targetId);
                sendSuccess(res, { liked: false, likesCount: updatedPost?.likesCount || 0 });
            } else {
                await Comment.findByIdAndUpdate(targetId, { $inc: { likesCount: -1 } });
                const updatedComment = await Comment.findById(targetId);
                sendSuccess(res, { liked: false, likesCount: updatedComment?.likesCount || 0 });
            }
        } else {
            await Like.create({
                user: userId,
                targetId,
                targetType
            });
            // Use atomic operation to increment
            if (targetType === 'Post') {
                await Post.findByIdAndUpdate(targetId, { $inc: { likesCount: 1 } });
                const updatedPost = await Post.findById(targetId);
                sendSuccess(res, { liked: true, likesCount: updatedPost?.likesCount || 0 });
            } else {
                await Comment.findByIdAndUpdate(targetId, { $inc: { likesCount: 1 } });
                const updatedComment = await Comment.findById(targetId);
                sendSuccess(res, { liked: true, likesCount: updatedComment?.likesCount || 0 });
            }
        }
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};
