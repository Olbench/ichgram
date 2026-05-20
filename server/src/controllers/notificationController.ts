import type { Response } from 'express';
import { Notification } from '../models/NotificationModel.js';
import type { AuthRequest } from '../middlewares/authMiddleware.js';
import { getErrorMessage } from '../utils/error.js';
import { sendError, sendSuccess } from '../utils/response.js';

/**
 * @desc    Get user notifications
 * @route   GET /api/notifications
 * @access  Private
 */
export const getNotifications = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            sendError(res, 'Not authorized', 401, 'UNAUTHORIZED');
            return;
        }

        const notifications = await Notification.find({ user: req.user._id })
            .populate('relatedUser', 'username avatar')
            .populate('relatedPost', 'image')
            .sort({ createdAt: -1 })
            .limit(50);

        sendSuccess(res, notifications);
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};

/**
 * @desc    Mark notification as read
 * @route   PUT /api/notifications/:id/read
 * @access  Private
 */
export const markAsRead = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const notificationId = req.params.id;

        if (!notificationId || Array.isArray(notificationId)) {
            sendError(res, 'Invalid notification id', 400, 'INVALID_ID');
            return;
        }

        if (!req.user) {
            sendError(res, 'Not authorized', 401, 'UNAUTHORIZED');
            return;
        }

        const notification = await Notification.findById(notificationId);

        if (!notification) {
            sendError(res, 'Notification not found', 404, 'NOTIFICATION_NOT_FOUND');
            return;
        }

        // Check ownership
        if (notification.user.toString() !== req.user._id.toString()) {
            sendError(res, 'Not authorized', 401, 'UNAUTHORIZED');
            return;
        }

        notification.read = true;
        await notification.save();

        sendSuccess(res, notification);
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};

/**
 * @desc    Mark all notifications as read
 * @route   PUT /api/notifications/read-all
 * @access  Private
 */
export const markAllAsRead = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            sendError(res, 'Not authorized', 401, 'UNAUTHORIZED');
            return;
        }

        await Notification.updateMany(
            { user: req.user._id, read: false },
            { $set: { read: true } }
        );

        sendSuccess(res, { message: 'All notifications marked as read' });
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};

/**
 * @desc    Get unread notification count
 * @route   GET /api/notifications/unread-count
 * @access  Private
 */
export const getUnreadCount = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            sendError(res, 'Not authorized', 401, 'UNAUTHORIZED');
            return;
        }

        const count = await Notification.countDocuments({
            user: req.user._id,
            read: false,
        });

        sendSuccess(res, { count });
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};

/**
 * @desc    Create notification (helper function)
 */
export const createNotification = async (
    userId: string,
    type: 'like' | 'comment' | 'follow',
    content: string,
    relatedUser?: string,
    relatedPost?: string
): Promise<void> => {
    try {
        const notificationData: any = {
            user: userId,
            type,
            content,
        };

        if (relatedUser) {
            notificationData.relatedUser = relatedUser;
        }

        if (relatedPost) {
            notificationData.relatedPost = relatedPost;
        }

        await Notification.create(notificationData);
    } catch (error) {
        console.error('Error creating notification:', error);
    }
};
