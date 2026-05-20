import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User, type IUser } from '../models/UserModel.js';
import { sendError } from '../utils/response.js';

export interface AuthRequest extends Request {
    user?: IUser;
}

interface DecodedToken {
    id: string;
}

export const protect = async (
    req: AuthRequest, 
    res: Response, 
    next: NextFunction
): Promise<void> => {
    let token: string | undefined;
    const secret = process.env.JWT_SECRET;

    if (!secret) {
        sendError(res, 'Server misconfiguration: JWT secret is missing', 500, 'INTERNAL_ERROR');
        return;
    }

    if (req.headers.authorization?.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];

            const decoded = jwt.verify(
                token!, 
                secret
            ) as DecodedToken;

            const user = await User.findById(decoded.id).select('-password');
            
            if (!user) {
                sendError(res, 'Not authorized, user not found', 401, 'UNAUTHORIZED');
                return;
            }

            req.user = user;
            next();
            return;
        } catch (error) {
            console.error('Auth Middleware Error:', error);
            sendError(res, 'Not authorized, token failed', 401, 'UNAUTHORIZED');
            return;
        }
    }

    if (!token) {
        sendError(res, 'Not authorized, no token', 401, 'UNAUTHORIZED');
    }
};

export const optionalProtect = async (
    req: AuthRequest,
    _res: Response,
    next: NextFunction
): Promise<void> => {
    const secret = process.env.JWT_SECRET;
    const authHeader = req.headers.authorization;

    if (!secret || !authHeader?.startsWith('Bearer ')) {
        next();
        return;
    }

    try {
        const token = authHeader.split(' ')[1];
        if (!token) {
            next();
            return;
        }
        const decoded = jwt.verify(token, secret) as unknown as DecodedToken;
        const user = await User.findById(decoded.id).select('-password');

        if (user) {
            req.user = user;
        }
    } catch {
        // Public route: silently continue without user context.
    }

    next();
};
