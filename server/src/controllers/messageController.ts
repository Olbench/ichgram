import type { Response } from 'express';
import { Types } from 'mongoose';
import { Message } from '../models/MessageModel.js';
import { User } from '../models/UserModel.js';
import type { AuthRequest } from '../middlewares/authMiddleware.js';
import { getErrorMessage } from '../utils/error.js';
import { sendError, sendSuccess } from '../utils/response.js';
import { emitMessageToRoom } from '../utils/socket.js';

/**
 * @desc    Send a message
 * @route   POST /api/messages
 * @access  Private
 */
export const sendMessage = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { receiverId, text } = req.body as { receiverId?: string; text?: string };

        if (!req.user) {
            sendError(res, 'Not authorized', 401, 'UNAUTHORIZED');
            return;
        }

        if (!receiverId || !text) {
            sendError(res, 'Receiver ID and text are required', 400, 'VALIDATION_ERROR');
            return;
        }

        if (!Types.ObjectId.isValid(receiverId)) {
            sendError(res, 'Invalid receiver ID', 400, 'INVALID_ID');
            return;
        }

        // Check if receiver exists
        const receiver = await User.findById(receiverId);
        if (!receiver) {
            sendError(res, 'Receiver not found', 404, 'USER_NOT_FOUND');
            return;
        }

        // Can't send message to yourself
        if (receiverId === req.user._id.toString()) {
            sendError(res, 'Cannot send message to yourself', 400, 'VALIDATION_ERROR');
            return;
        }

        const message = await Message.create({
            sender: req.user._id,
            receiver: receiverId,
            text,
        });

        await message.populate('sender', 'username avatar');
        await message.populate('receiver', 'username avatar');

        emitMessageToRoom(message);
        sendSuccess(res, message, 201);
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};

/**
 * @desc    Get conversation with a specific user
 * @route   GET /api/messages/:userId
 * @access  Private
 */
export const getConversation = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.params.userId;

        if (!req.user) {
            sendError(res, 'Not authorized', 401, 'UNAUTHORIZED');
            return;
        }

        if (!userId || Array.isArray(userId)) {
            sendError(res, 'Invalid user ID', 400, 'INVALID_ID');
            return;
        }

        if (!Types.ObjectId.isValid(userId)) {
            sendError(res, 'Invalid user ID', 400, 'INVALID_ID');
            return;
        }

        const messages = await Message.find({
            $or: [
                { sender: req.user._id, receiver: userId },
                { sender: userId, receiver: req.user._id },
            ],
        })
            .populate('sender', 'username avatar')
            .populate('receiver', 'username avatar')
            .sort({ createdAt: 1 });

        sendSuccess(res, messages);
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};

/**
 * @desc    Get all conversations (list of users with last message)
 * @route   GET /api/messages
 * @access  Private
 */
export const getConversations = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            sendError(res, 'Not authorized', 401, 'UNAUTHORIZED');
            return;
        }

        // Get all messages where user is sender or receiver
        const messages = await Message.find({
            $or: [{ sender: req.user._id }, { receiver: req.user._id }],
        })
            .populate('sender', 'username avatar')
            .populate('receiver', 'username avatar')
            .sort({ createdAt: -1 });

        // Group by conversation partner
        const conversationsMap = new Map();

        for (const message of messages) {
            const partnerId =
                message.sender._id.toString() === req.user._id.toString()
                    ? message.receiver._id.toString()
                    : message.sender._id.toString();

            if (!conversationsMap.has(partnerId)) {
                const partner =
                    message.sender._id.toString() === req.user._id.toString()
                        ? message.receiver
                        : message.sender;

                conversationsMap.set(partnerId, {
                    user: partner,
                    lastMessage: message,
                    unreadCount: 0,
                });
            }

            // Count unread messages
            if (
                message.receiver._id.toString() === req.user._id.toString() &&
                !message.read
            ) {
                conversationsMap.get(partnerId).unreadCount++;
            }
        }

        const conversations = Array.from(conversationsMap.values());

        sendSuccess(res, conversations);
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};

/**
 * @desc    Mark all incoming messages in a conversation as read
 * @route   PUT /api/messages/:userId/read-all
 * @access  Private
 */
export const markConversationAsRead = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.params.userId;

        if (!req.user) {
            sendError(res, 'Not authorized', 401, 'UNAUTHORIZED');
            return;
        }

        if (!userId || Array.isArray(userId) || !Types.ObjectId.isValid(userId)) {
            sendError(res, 'Invalid user ID', 400, 'INVALID_ID');
            return;
        }

        const result = await Message.updateMany(
            {
                sender: userId,
                receiver: req.user._id,
                read: false,
            },
            { $set: { read: true } }
        );

        sendSuccess(res, { modifiedCount: result.modifiedCount });
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};

/**
 * @desc    Mark message as read
 * @route   PUT /api/messages/:id/read
 * @access  Private
 */
export const markMessageAsRead = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const messageId = req.params.id;

        if (!messageId || Array.isArray(messageId)) {
            sendError(res, 'Invalid message ID', 400, 'INVALID_ID');
            return;
        }

        if (!req.user) {
            sendError(res, 'Not authorized', 401, 'UNAUTHORIZED');
            return;
        }

        const message = await Message.findById(messageId);

        if (!message) {
            sendError(res, 'Message not found', 404, 'MESSAGE_NOT_FOUND');
            return;
        }

        // Only receiver can mark as read
        if (message.receiver.toString() !== req.user._id.toString()) {
            sendError(res, 'Not authorized', 401, 'UNAUTHORIZED');
            return;
        }

        message.read = true;
        await message.save();

        sendSuccess(res, message);
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};

/**
 * @desc    Get unread message count
 * @route   GET /api/messages/unread-count
 * @access  Private
 */
export const getUnreadMessageCount = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            sendError(res, 'Not authorized', 401, 'UNAUTHORIZED');
            return;
        }

        const count = await Message.countDocuments({
            receiver: req.user._id,
            read: false,
        });

        sendSuccess(res, { count });
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};
