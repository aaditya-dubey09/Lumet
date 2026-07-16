import jwt, { SignOptions } from 'jsonwebtoken';
import { jwtConfig } from '../configs/jwt.config.js';

export type TokenPayload = {
    userId: string;
};

export const generateTokens = (userId: string, _deviceType?: 'web' | 'mobile') => {
    const accessToken = jwt.sign(
        { userId },
        jwtConfig.accessSecret,
        { expiresIn: jwtConfig.accessTokenExpires as SignOptions['expiresIn'] }
    );
    const refreshToken = jwt.sign(
        { userId },
        jwtConfig.refreshSecret,
        { expiresIn: jwtConfig.refreshTokenExpires as SignOptions['expiresIn'] }
    );
    return { accessToken, refreshToken };
};

export const verifyAccessToken = (token: string) => {
    try {
        return jwt.verify(token, jwtConfig.accessSecret) as TokenPayload;
    } catch (error) {
        throw { message: 'Access token expired or invalid', statusCode: 401 };
    }
};

export const verifyRefreshToken = (token: string) => {
    try {
        return jwt.verify(token, jwtConfig.refreshSecret) as TokenPayload;
    } catch (error) {
        throw { message: 'Refresh token expired or invalid', statusCode: 401 };
    }
};
