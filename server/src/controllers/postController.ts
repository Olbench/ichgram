import type { Response } from 'express';
import { Post } from '../models/PostModel.js';
import { Like } from '../models/LikeModel.js';
import cloudinary from '../config/cloudinary.js';
import type { AuthRequest } from '../middlewares/authMiddleware.js';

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
            res.status(401).json({ message: 'Not authorized' });
            return;
        }

        // 2. Проверяем наличие файла
        if (!req.file) {
            res.status(400).json({ message: 'Please upload an image' });
            return;
        }

        // 3. Загружаем буфер файла в Cloudinary
        // Используем Promise для загрузки потока
        const uploadResponse = await new Promise((resolve, reject) => {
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
            author: req.user._id as any, 
            image: (uploadResponse as any).secure_url,
            caption
        });

        res.status(201).json(post);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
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
        
        if (!req.user) {
            res.status(401).json({ message: 'Not authorized' });
            return;
        }
        
        const userId = req.user._id;

        const post = await Post.findById(postId);
        console.log(typeof(post))
        
        if (!post) {
            res.status(404).json({ message: 'Post not found' });
            return;
        }

        const existingLike = await Like.findOne({
            user: userId as any,
            targetId: postId as any,
            targetType: 'Post'
        });

        if (existingLike) {
            await existingLike.deleteOne();
            post.likesCount = Math.max(0, post.likesCount - 1);
            await post.save();
            res.json({ liked: false, likesCount: post.likesCount });
        } else {
            await Like.create({
                user: userId as any,
                targetId: postId as any,
                targetType: 'Post'
            });
            post.likesCount += 1;
            await post.save();
            res.json({ liked: true, likesCount: post.likesCount });
        }
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

/**
 * @desc    Получить один пост по ID
 * @route   GET /api/posts/:id
 * @access  Public
 */
export const getPostById = async (_req: AuthRequest, res: Response): Promise<void> => {
    try {
        const post = await Post.findById(_req.params.id).populate('author', 'username avatar');
        if (!post) {
            res.status(404).json({ message: 'Post not found' });
            return;
        }
        res.json(post);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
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
        res.json(posts);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

/**
 * @desc    Удалить пост
 * @route   DELETE /api/posts/:id
 * @access  Private
 */
export const deletePost = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ message: 'Not authorized' });
            return;
        }

        const post = await Post.findById(req.params.id);

        if (!post) {
            res.status(404).json({ message: 'Post not found' });
            return;
        }

        // Проверяем, что удаляет именно автор
        if (post.author.toString() !== req.user._id.toString()) {
            res.status(401).json({ message: 'User not authorized to delete this post' });
            return;
        }

        await post.deleteOne();
        res.json({ message: 'Post removed' });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
