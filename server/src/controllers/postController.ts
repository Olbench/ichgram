import type { Response } from 'express';
import type { UploadApiResponse } from 'cloudinary';
import { Post } from '../models/PostModel.js';
import { Like } from '../models/LikeModel.js';
import cloudinary from '../config/cloudinary.js';
import type { AuthRequest } from '../middlewares/authMiddleware.js';
import { getErrorMessage } from '../utils/error.js';
import { sendError, sendSuccess } from '../utils/response.js';

/**
 * @desc    Создать новый пост
 * @route   POST /api/posts
 * @access  Private
 */
export const createPost = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { caption } = req.body;

        // 1. Проверяем наличие пользователя (защита для TS)
        if (!req.user) {
            sendError(res, 'Not authorized', 401, 'UNAUTHORIZED');
            return;
        }

        // 2. Проверяем наличие файла
        if (!req.file) {
            sendError(res, 'Please upload an image', 400, 'VALIDATION_ERROR');
            return;
        }

        // 3. Загружаем буфер файла в Cloudinary
        // Используем Promise для загрузки потока
        const uploadResponse = await new Promise<UploadApiResponse>((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                { folder: 'posts' },
                (error, result) => {
                    if (result) resolve(result);
                    else reject(error);
                }
            );
            uploadStream.end(req.file!.buffer);
        });

        // 4. Создаем пост
        // Используем req.user._id (без знака вопроса), так как мы выше проверили его наличие
        const post = await Post.create({
            author: req.user._id,
            image: uploadResponse.secure_url,
            caption
        });

        sendSuccess(res, post, 201);
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};

/**
 * @desc    Лайкнуть/Разлайкнуть пост
 * @route   POST /api/posts/:id/like
 * @access  Private
 */
export const togglePostLike = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const postId = req.params.id;
        if (!postId || Array.isArray(postId)) {
            sendError(res, 'Invalid post id', 400, 'INVALID_ID');
            return;
        }
        
        if (!req.user) {
            sendError(res, 'Not authorized', 401, 'UNAUTHORIZED');
            return;
        }
        
        const userId = req.user._id;

        const post = await Post.findById(postId);
        
        if (!post) {
            sendError(res, 'Post not found', 404, 'POST_NOT_FOUND');
            return;
        }

        const existingLike = await Like.findOne({
            user: userId,
            targetId: postId,
            targetType: 'Post'
        });

        if (existingLike) {
            await existingLike.deleteOne();
            post.likesCount = Math.max(0, post.likesCount - 1);
            await post.save();
            sendSuccess(res, { liked: false, likesCount: post.likesCount });
        } else {
            await Like.create({
                user: userId,
                targetId: postId,
                targetType: 'Post'
            });
            post.likesCount += 1;
            await post.save();
            sendSuccess(res, { liked: true, likesCount: post.likesCount });
        }
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};

/**
 * @desc    Получить один пост по ID
 * @route   GET /api/posts/:id
 * @access  Public
 */
export const getPostById = async (_req: AuthRequest, res: Response): Promise<void> => {
    try {
        const postId = _req.params.id;
        if (!postId || Array.isArray(postId)) {
            sendError(res, 'Invalid post id', 400, 'INVALID_ID');
            return;
        }

        const post = await Post.findById(postId).populate('author', 'username avatar');
        if (!post) {
            sendError(res, 'Post not found', 404, 'POST_NOT_FOUND');
            return;
        }
        sendSuccess(res, post);
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};

/**
 * @desc    Получить все посты (лента)
 * @route   GET /api/posts
 * @access  Public/Private
 */
export const getAllPosts = async (_req: AuthRequest, res: Response): Promise<void> => {
    try {
        const posts = await Post.find()
            .populate('author', 'username avatar')
            .sort({ createdAt: -1 });
        sendSuccess(res, posts);
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};

/**
 * @desc    Удалить пост
 * @route   DELETE /api/posts/:id
 * @access  Private
 */
export const deletePost = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const postId = req.params.id;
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

        // Проверяем, что удаляет именно автор
        if (post.author.toString() !== req.user._id.toString()) {
            sendError(res, 'User not authorized to delete this post', 401, 'UNAUTHORIZED');
            return;
        }

        await post.deleteOne();
        sendSuccess(res, { message: 'Post removed' });
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};
