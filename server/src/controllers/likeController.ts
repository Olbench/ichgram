import type { Response } from 'express';
import { Post } from '../models/PostModel.js';
import { Comment } from '../models/CommentModel.js';
import { Like } from '../models/LikeModel.js';
import type { AuthRequest } from '../middlewares/authMiddleware.js';

/**
 * @desc    Лайкнуть/Разлайкнуть сущность (Пост или Комментарий)
 * @route   POST /api/likes/toggle
 * @access  Private
 */
export const toggleLike = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { targetId, targetType } = req.body;
        const userId = req.user?._id;

        if (!userId) {
            res.status(401).json({ message: 'Not authorized' });
            return;
        }

        if (!targetId || !targetType || !['Post', 'Comment'].includes(targetType)) {
            res.status(400).json({ message: 'Invalid targetId or targetType' });
            return;
        }

        // Проверяем существование цели
        let target;
        if (targetType === 'Post') {
            target = await Post.findById(targetId);
        } else {
            target = await Comment.findById(targetId);
        }

        if (!target) {
            res.status(404).json({ message: `${targetType} not found` });
            return;
        }

        const existingLike = await Like.findOne({
            user: userId as any,
            targetId: targetId as any,
            targetType
        });

        if (existingLike) {
            await existingLike.deleteOne();
            (target as any).likesCount = Math.max(0, (target as any).likesCount - 1);
            await target.save();
            res.json({ liked: false, likesCount: (target as any).likesCount });
        } else {
            await Like.create({
                user: userId as any,
                targetId: targetId as any,
                targetType
            });
            (target as any).likesCount += 1;
            await target.save();
            res.json({ liked: true, likesCount: (target as any).likesCount });
        }
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
