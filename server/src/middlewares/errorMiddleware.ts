import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { getErrorMessage, isMongoDuplicateKeyError } from '../utils/error.js';
import { sendError } from '../utils/response.js';

export const notFound = (_req: Request, res: Response): void => {
    sendError(res, 'Route not found', 404, 'NOT_FOUND');
};

export const errorHandler = (
    error: unknown,
    _req: Request,
    res: Response,
    _next: NextFunction
): void => {
    if (res.headersSent) {
        return;
    }

    if (error instanceof mongoose.Error.CastError) {
        sendError(res, `Invalid ${error.path}`, 400, 'INVALID_ID');
        return;
    }

    if (isMongoDuplicateKeyError(error)) {
        sendError(res, 'Duplicate key error', 400, 'DUPLICATE_KEY');
        return;
    }

    sendError(res, getErrorMessage(error), 500, 'INTERNAL_ERROR');
};
