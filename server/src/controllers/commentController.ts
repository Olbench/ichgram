import type { Response } from 'express';
import { Comment } from '../models/CommentModel.js';
import { Post } from '../models/PostModel.js';
import { Like } from '../models/LikeModel.js';
import type { AuthRequest } from '../middlewares/authMiddleware.js';

/**
 * @desc    Добавить комментарий к посту
 * @route   POST /api/posts/:postId/comments
 * @access  Private
 */
export const addComment = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { text } = req.body;
        const { postId } = req.params;

        if (!text) {
            res.status(400).json({ message: 'Comment text is required' });
            return;
        }

        const post = await Post.findById(postId);
        if (!post) {
            res.status(404).json({ message: 'Post not found' });
            return;
        }

        const comment = await Comment.create({
            post: postId as any,
            author: req.user?._id as any,
            text
        });

        // Увеличиваем счетчик комментариев у поста
        post.commentsCount += 1;
        await post.save();

        // Подгружаем инфо об авторе для ответа
        await comment.populate('author', 'username avatar');

        res.status(201).json(comment);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

/**
 * @desc    Получить комментарии к посту
 * @route   GET /api/posts/:postId/comments
 * @access  Public
 */
export const getPostComments = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { postId } = req.params;
        
        if (!postId) {
            res.status(400).json({ message: "Post ID is required" });
            return;
        }
        
        const comments = await Comment.find({ post: postId as any })
            .populate('author', 'username avatar')
            .sort({ createdAt: -1 });

        res.json(comments);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

/**
 * @desc    Удалить комментарий
 * @route   DELETE /api/comments/:id
 * @access  Private
 */
export const deleteComment = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const comment = await Comment.findById(req.params.id);

        if (!comment) {
            res.status(404).json({ message: 'Comment not found' });
            return;
        }

        // КРИТИЧЕСКИ ВАЖНО: проверка на наличие пользователя
        if (!req.user) {
            res.status(401).json({ message: 'Not authorized' });
            return;
        }

        // Проверка авторства (или автор поста тоже может удалять, но пока только автор коммента)
        if (comment.author.toString() !== req.user._id.toString()) {
            res.status(401).json({ message: 'Not authorized to delete this comment' });
            return;
        }

        const post = await Post.findById(comment.post);
        if (post) {
            post.commentsCount = Math.max(0, post.commentsCount - 1);
            await post.save();
        }

        await comment.deleteOne();
        res.json({ message: 'Comment removed' });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

/**
 * @desc    Лайкнуть/Разлайкнуть комментарий
 * @route   POST /api/comments/:id/like
 * @access  Private
 */
export const toggleCommentLike = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const commentId = req.params.id;
        const userId = req.user?._id;

        // КРИТИЧЕСКИ ВАЖНО: проверка на наличие пользователя
        if (!userId) {
            res.status(401).json({ message: "Unauthorized" });
            return;
        }
        
        const comment = await Comment.findById(commentId);
        if (!comment) {
            res.status(404).json({ message: 'Comment not found' });
            return;
        }

        const existingLike = await Like.findOne({
            user: userId as any,
            targetId: commentId as any,
            targetType: 'Comment'
        });

        if (existingLike) {
            await existingLike.deleteOne();
            comment.likesCount = Math.max(0, comment.likesCount - 1);
            await comment.save();
            res.json({ liked: false, likesCount: comment.likesCount });
        } else {
            await Like.create({
                user: userId as any,
                targetId: commentId as any,
                targetType: 'Comment'
            });
            comment.likesCount += 1;
            await comment.save();
            res.json({ liked: true, likesCount: comment.likesCount });
        }
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
