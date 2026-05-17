import type { Response } from 'express';
import { Comment } from '../models/CommentModel.js';
import { Post } from '../models/PostModel.js';
import { Like } from '../models/LikeModel.js';
import type { AuthRequest } from '../middlewares/authMiddleware.js';
import { getErrorMessage } from '../utils/error.js';
import { sendError, sendSuccess } from '../utils/response.js';

/**
 * @desc    Добавить комментарий к посту
 * @route   POST /api/posts/:postId/comments
 * @access  Private
 */
export const addComment = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { text } = req.body;
        const postId = req.params.postId;

        if (!text) {
            sendError(res, 'Comment text is required', 400, 'VALIDATION_ERROR');
            return;
        }

        if (!postId || Array.isArray(postId)) {
            sendError(res, 'Invalid post id', 400, 'INVALID_ID');
            return;
        }

        if (!req.user) {
            sendError(res, 'Not authorized', 401, 'UNAUTHORIZED');
            return;
        }

        const post = await Post.findById(postId);
        if (!post) {
            sendError(res, 'Post not found', 404, 'POST_NOT_FOUND');
            return;
        }

        const comment = await Comment.create({
            post: postId,
            author: req.user._id,
            text
        });

        // Увеличиваем счетчик комментариев у поста
        post.commentsCount += 1;
        await post.save();

        // Подгружаем инфо об авторе для ответа
        await comment.populate('author', 'username avatar');

        sendSuccess(res, comment, 201);
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};

/**
 * @desc    Получить комментарии к посту
 * @route   GET /api/posts/:postId/comments
 * @access  Public
 */
export const getPostComments = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const postId = req.params.postId;
        
        if (!postId || Array.isArray(postId)) {
            sendError(res, 'Invalid post id', 400, 'INVALID_ID');
            return;
        }
        
        const comments = await Comment.find({ post: postId })
            .populate('author', 'username avatar')
            .sort({ createdAt: -1 });

        sendSuccess(res, comments);
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};

/**
 * @desc    Удалить комментарий
 * @route   DELETE /api/comments/:id
 * @access  Private
 */
export const deleteComment = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const commentId = req.params.id;
        if (!commentId || Array.isArray(commentId)) {
            sendError(res, 'Invalid comment id', 400, 'INVALID_ID');
            return;
        }

        const comment = await Comment.findById(commentId);

        if (!comment) {
            sendError(res, 'Comment not found', 404, 'COMMENT_NOT_FOUND');
            return;
        }

        // КРИТИЧЕСКИ ВАЖНО: проверка на наличие пользователя
        if (!req.user) {
            sendError(res, 'Not authorized', 401, 'UNAUTHORIZED');
            return;
        }

        // Проверка авторства (или автор поста тоже может удалять, но пока только автор коммента)
        if (comment.author.toString() !== req.user._id.toString()) {
            sendError(res, 'Not authorized to delete this comment', 401, 'UNAUTHORIZED');
            return;
        }

        const post = await Post.findById(comment.post);
        if (post) {
            post.commentsCount = Math.max(0, post.commentsCount - 1);
            await post.save();
        }

        await comment.deleteOne();
        sendSuccess(res, { message: 'Comment removed' });
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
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
        if (!commentId || Array.isArray(commentId)) {
            sendError(res, 'Invalid comment id', 400, 'INVALID_ID');
            return;
        }

        const userId = req.user?._id;

        // КРИТИЧЕСКИ ВАЖНО: проверка на наличие пользователя
        if (!userId) {
            sendError(res, 'Unauthorized', 401, 'UNAUTHORIZED');
            return;
        }
        
        const comment = await Comment.findById(commentId);
        if (!comment) {
            sendError(res, 'Comment not found', 404, 'COMMENT_NOT_FOUND');
            return;
        }

        const existingLike = await Like.findOne({
            user: userId,
            targetId: commentId,
            targetType: 'Comment'
        });

        if (existingLike) {
            await existingLike.deleteOne();
            comment.likesCount = Math.max(0, comment.likesCount - 1);
            await comment.save();
            sendSuccess(res, { liked: false, likesCount: comment.likesCount });
        } else {
            await Like.create({
                user: userId,
                targetId: commentId,
                targetType: 'Comment'
            });
            comment.likesCount += 1;
            await comment.save();
            sendSuccess(res, { liked: true, likesCount: comment.likesCount });
        }
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};
