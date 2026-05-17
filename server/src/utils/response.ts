import type { Response } from 'express';

export const sendSuccess = <T>(res: Response, data: T, statusCode = 200): void => {
    res.status(statusCode).json({
        success: true,
        data,
    });
};

export const sendError = (res: Response, message: string, statusCode = 400, code?: string): void => {
    res.status(statusCode).json({
        success: false,
        error: {
            message,
            code,
        },
    });
};
