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
