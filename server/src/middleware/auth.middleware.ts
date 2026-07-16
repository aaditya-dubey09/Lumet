import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/token.utility.js';

export const authenticateUser = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Access token is required' });
    }

    const token = authHeader.slice('Bearer '.length).trim();

    try {
        const payload = verifyAccessToken(token);
        req.userId = payload.userId;
        next();
    } catch (error: any) {
        return res.status(error?.statusCode ?? 401).json({ message: error?.message ?? 'Unauthorized' });
    }
};