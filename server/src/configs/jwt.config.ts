import { Secret } from 'jsonwebtoken';

if (!process.env.ACCESS_SECRET || !process.env.REFRESH_SECRET) {
    throw new Error('Required JWT environment variables are missing!');
}

export const jwtConfig = {
    accessSecret: process.env.ACCESS_SECRET as Secret,
    refreshSecret: process.env.REFRESH_SECRET as Secret,
    accessTokenExpires: process.env.ACCESS_TOKEN_EXPIRES ?? '15m',
    refreshTokenExpires: process.env.REFRESH_TOKEN_EXPIRES ?? '7d'
};
