import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User, type IUser } from '../models/UserModel.js';

export interface AuthRequest extends Request {
    user?: IUser;
    file?: any; // Для работы с загруженными файлами (Multer)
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
        res.status(500).json({ message: 'Server misconfiguration: JWT secret is missing' });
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
                res.status(401).json({ message: 'Not authorized, user not found' });
                return;
            }

            req.user = user;
            next();
            return;
        } catch (error) {
            console.error('Auth Middleware Error:', error);
            res.status(401).json({ message: 'Not authorized, token failed' });
            return;
        }
    }

    if (!token) {
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};
