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
            caption: typeof caption === 'string' ? caption : ''
        });

        await post.populate('author', 'username avatar');

        sendSuccess(res, {
            ...post.toObject(),
            likedByMe: false
        }, 201);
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
            // Use atomic operation to decrement
            await Post.findByIdAndUpdate(postId, { $inc: { likesCount: -1 } });
            const updatedPost = await Post.findById(postId);
            sendSuccess(res, { liked: false, likesCount: updatedPost?.likesCount || 0 });
        } else {
            await Like.create({
                user: userId,
                targetId: postId,
                targetType: 'Post'
            });
            // Use atomic operation to increment
            await Post.findByIdAndUpdate(postId, { $inc: { likesCount: 1 } });
            const updatedPost = await Post.findById(postId);
            
            // Create notification if not liking own post
            if (post.author.toString() !== userId.toString()) {
                const { createNotification } = await import('./notificationController.js');
                await createNotification(
                    post.author.toString(),
                    'like',
                    `${req.user.username} liked your post`,
                    userId.toString(),
                    postId
                );
            }
            
            sendSuccess(res, { liked: true, likesCount: updatedPost?.likesCount || 0 });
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
export const getPostById = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const postId = req.params.id;
        if (!postId || Array.isArray(postId)) {
            sendError(res, 'Invalid post id', 400, 'INVALID_ID');
            return;
        }

        const post = await Post.findById(postId).populate('author', 'username avatar');
        if (!post) {
            sendError(res, 'Post not found', 404, 'POST_NOT_FOUND');
            return;
        }

        // Check if current user liked this post
        let likedByMe = false;
        if (req.user) {
            const like = await Like.findOne({
                user: req.user._id,
                targetId: postId,
                targetType: 'Post'
            });
            likedByMe = !!like;
        }

        const postWithLike = {
            ...post.toObject(),
            likedByMe
        };

        sendSuccess(res, postWithLike);
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};

/**
 * @desc    Получить все посты (лента)
 * @route   GET /api/posts
 * @access  Public/Private
 */
export const getAllPosts = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const limit = Number.parseInt(req.query.limit as string) || 20;
        const cursor = req.query.cursor as string;

        const query: any = {};
        if (cursor) {
            query._id = { $lt: cursor };
        }

        const posts = await Post.find(query)
            .populate('author', 'username avatar')
            .sort({ createdAt: -1 })
            .limit(limit + 1);

        // Add likedByMe for each post
        const postsWithLikes = await Promise.all(
            posts.map(async (post) => {
                let likedByMe = false;
                if (req.user) {
                    const like = await Like.findOne({
                        user: req.user._id,
                        targetId: post._id,
                        targetType: 'Post'
                    });
                    likedByMe = !!like;
                }
                const postObj = post.toObject();
                return {
                    ...postObj,
                    likedByMe
                };
            })
        );

        const hasMore = postsWithLikes.length > limit;
        const postsToReturn = hasMore ? postsWithLikes.slice(0, limit) : postsWithLikes;
        let nextCursor: string | null = null;
        if (hasMore && postsToReturn.length > 0) {
            const lastPost = postsToReturn[postsToReturn.length - 1];
            if (lastPost && lastPost._id) {
                nextCursor = String(lastPost._id);
            }
        }

        sendSuccess(res, {
            posts: postsToReturn,
            hasMore,
            nextCursor,
        });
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

/**
 * @desc    Get posts by username
 * @route   GET /api/users/:username/posts
 * @access  Public
 */
export const getUserPosts = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { username } = req.params;

        if (!username) {
            sendError(res, 'Username is required', 400, 'VALIDATION_ERROR');
            return;
        }

        // Find user by username
        const { User } = await import('../models/UserModel.js');
        const user = await User.findOne({ username });

        if (!user) {
            sendError(res, 'User not found', 404, 'USER_NOT_FOUND');
            return;
        }

        // Get user's posts
        const posts = await Post.find({ author: user._id })
            .populate('author', 'username avatar')
            .sort({ createdAt: -1 });

        // Add likedByMe for each post
        const postsWithLikes = await Promise.all(
            posts.map(async (post) => {
                let likedByMe = false;
                if (req.user) {
                    const like = await Like.findOne({
                        user: req.user._id,
                        targetId: post._id,
                        targetType: 'Post'
                    });
                    likedByMe = !!like;
                }
                return {
                    ...post.toObject(),
                    likedByMe
                };
            })
        );

        sendSuccess(res, postsWithLikes);
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};

/**
 * @desc    Update post caption
 * @route   PUT /api/posts/:id
 * @access  Private
 */
export const updatePost = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const postId = req.params.id;
        const { caption } = req.body as { caption?: string };

        if (!postId || Array.isArray(postId)) {
            sendError(res, 'Invalid post id', 400, 'INVALID_ID');
            return;
        }

        if (!req.user) {
            sendError(res, 'Not authorized', 401, 'UNAUTHORIZED');
            return;
        }

        if (caption === undefined) {
            sendError(res, 'Caption is required', 400, 'VALIDATION_ERROR');
            return;
        }

        const post = await Post.findById(postId);

        if (!post) {
            sendError(res, 'Post not found', 404, 'POST_NOT_FOUND');
            return;
        }

        // Check if user is the author
        if (post.author.toString() !== req.user._id.toString()) {
            sendError(res, 'Not authorized to edit this post', 401, 'UNAUTHORIZED');
            return;
        }

        post.caption = caption;
        const updatedPost = await post.save();

        await updatedPost.populate('author', 'username avatar');

        sendSuccess(res, updatedPost);
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};
