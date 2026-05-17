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
        let target: LikeableTarget | null = null;
        if (targetType === 'Post') {
            target = await Post.findById(targetId);
        } else {
            target = await Comment.findById(targetId);
        }

        if (!target) {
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
            target.likesCount = Math.max(0, target.likesCount - 1);
            await target.save();
            sendSuccess(res, { liked: false, likesCount: target.likesCount });
        } else {
            await Like.create({
                user: userId,
                targetId,
                targetType
            });
            target.likesCount += 1;
            await target.save();
            sendSuccess(res, { liked: true, likesCount: target.likesCount });
        }
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};
