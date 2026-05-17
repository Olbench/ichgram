import type { Request, Response } from 'express';
import { User } from '../models/UserModel.js';
import { getErrorMessage } from '../utils/error.js';
import { sendError, sendSuccess } from '../utils/response.js';

const escapeRegex = (value: string): string => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

export const searchUsers = async (req: Request, res: Response): Promise<void> => {
    try {
        const query = typeof req.query.q === 'string' ? req.query.q.trim() : '';
        const rawLimit = typeof req.query.limit === 'string' ? Number.parseInt(req.query.limit, 10) : 10;
        const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 50) : 10;

        if (!query) {
            sendError(res, 'Query parameter q is required', 400, 'VALIDATION_ERROR');
            return;
        }

        const safeQuery = escapeRegex(query);
        const regex = new RegExp(safeQuery, 'i');

        const users = await User.find(
            {
                $or: [{ username: regex }, { fullName: regex }],
            },
            '_id username fullName avatar'
        )
            .sort({ createdAt: -1 })
            .limit(limit);

        sendSuccess(res, users);
    } catch (error: unknown) {
        sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
    }
};
