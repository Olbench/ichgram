import type { NextFunction, Request, Response } from 'express';
import { sendError } from '../utils/response.js';

const isNonEmptyString = (value: unknown): value is string => {
    return typeof value === 'string' && value.trim().length > 0;
};

export const validateRegister = (req: Request, res: Response, next: NextFunction): void => {
    const { username, email, password } = req.body as {
        username?: unknown;
        email?: unknown;
        password?: unknown;
    };

    if (!isNonEmptyString(username) || username.trim().length < 3) {
        sendError(res, 'Username must be at least 3 characters', 400, 'VALIDATION_ERROR');
        return;
    }

    if (!isNonEmptyString(email)) {
        sendError(res, 'Email is required', 400, 'VALIDATION_ERROR');
        return;
    }

    if (!isNonEmptyString(password) || password.length < 6) {
        sendError(res, 'Password must be at least 6 characters', 400, 'VALIDATION_ERROR');
        return;
    }

    next();
};

export const validateLogin = (req: Request, res: Response, next: NextFunction): void => {
    const { email, password } = req.body as { email?: unknown; password?: unknown };

    if (!isNonEmptyString(email) || !isNonEmptyString(password)) {
        sendError(res, 'Email and password are required', 400, 'VALIDATION_ERROR');
        return;
    }

    next();
};

export const validateUpdateProfile = (req: Request, res: Response, next: NextFunction): void => {
    const { username, fullName, bio, email } = req.body as Record<string, unknown>;

    if (username !== undefined && typeof username !== 'string') {
        sendError(res, 'Username must be a string', 400, 'VALIDATION_ERROR');
        return;
    }

    if (fullName !== undefined && typeof fullName !== 'string') {
        sendError(res, 'Full name must be a string', 400, 'VALIDATION_ERROR');
        return;
    }

    if (bio !== undefined && typeof bio !== 'string') {
        sendError(res, 'Bio must be a string', 400, 'VALIDATION_ERROR');
        return;
    }

    if (email !== undefined && typeof email !== 'string') {
        sendError(res, 'Email must be a string', 400, 'VALIDATION_ERROR');
        return;
    }

    next();
};

export const validateCreatePost = (req: Request, res: Response, next: NextFunction): void => {
    const { caption } = req.body as { caption?: unknown };

    if (caption !== undefined && typeof caption !== 'string') {
        sendError(res, 'Caption must be a string', 400, 'VALIDATION_ERROR');
        return;
    }

    next();
};

export const validateAddComment = (req: Request, res: Response, next: NextFunction): void => {
    const { text } = req.body as { text?: unknown };

    if (!isNonEmptyString(text)) {
        sendError(res, 'Comment text is required', 400, 'VALIDATION_ERROR');
        return;
    }

    next();
};

export const validateToggleLikeBody = (req: Request, res: Response, next: NextFunction): void => {
    const { targetId, targetType } = req.body as { targetId?: unknown; targetType?: unknown };

    if (!isNonEmptyString(targetId)) {
        sendError(res, 'targetId is required', 400, 'VALIDATION_ERROR');
        return;
    }

    if (targetType !== 'Post' && targetType !== 'Comment') {
        sendError(res, 'targetType must be Post or Comment', 400, 'VALIDATION_ERROR');
        return;
    }

    next();
};


export const validateSendMessage = (req: Request, res: Response, next: NextFunction): void => {
    const { receiverId, text } = req.body as { receiverId?: unknown; text?: unknown };

    if (!isNonEmptyString(receiverId)) {
        sendError(res, 'Receiver ID is required', 400, 'VALIDATION_ERROR');
        return;
    }

    if (!isNonEmptyString(text)) {
        sendError(res, 'Message text is required', 400, 'VALIDATION_ERROR');
        return;
    }

    next();
};

export const validateUpdatePost = (req: Request, res: Response, next: NextFunction): void => {
    const { caption } = req.body as { caption?: unknown };

    if (caption !== undefined && typeof caption !== 'string') {
        sendError(res, 'Caption must be a string', 400, 'VALIDATION_ERROR');
        return;
    }

    next();
};
