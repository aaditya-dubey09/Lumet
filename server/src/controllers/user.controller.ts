import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler.utility.js';
import { registerUserService, loginUserService, refreshTokenService, logoutUserService, getCurrentUserService, savePushTokenService, getPublicProfileService, updateProfilePreferencesService, deleteAccountService } from '../services/user.service.js';

export const registerUser = asyncHandler(async (req: Request, res: Response) => {
    const deviceType = (req.headers['x-device-type'] as 'web' | 'mobile') || req.body.deviceType || 'web';

    const { user, tokens } = await registerUserService(req.body, deviceType);

    return res.status(201).json({
        success: true,
        message: 'User registered successfully',
        user,
        tokens
    });
});

export const loginUser = asyncHandler(async (req: Request, res: Response) => {
    const deviceType = (req.headers['x-device-type'] as 'web' | 'mobile') || req.body.deviceType || 'web';
    const { user, tokens } = await loginUserService(req.body, deviceType);

    return res.status(200).json({
        success: true,
        message: 'User logged in successfully',
        user,
        tokens
    });
});

export const refreshAccessToken = asyncHandler(async (req: Request, res: Response) => {
    const refreshToken = req.body.refreshToken;
    if (!refreshToken) {
        return res.status(400).json({ message: 'Refresh token is required' });
    }

    const { user, tokens } = await refreshTokenService(refreshToken);
    return res.status(200).json({
        success: true,
        message: 'Access token refreshed successfully',
        user,
        tokens
    });
});

export const logoutUser = asyncHandler(async (req: Request, res: Response) => {
    const refreshToken = req.body.refreshToken;
    if (!refreshToken) {
        return res.status(400).json({ message: 'Refresh token is required' });
    }

    await logoutUserService(refreshToken);
    return res.status(200).json({
        success: true,
        message: 'User logged out successfully'
    });
});

export const getCurrentUser = asyncHandler(async (req: Request, res: Response) => {
    if (!req.userId) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    const user = await getCurrentUserService(req.userId);
    return res.status(200).json({
        success: true,
        user
    });
});

export const savePushToken = asyncHandler(async (req: Request, res: Response) => {
    if (!req.userId) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    const { token, platform } = req.body;
    const result = await savePushTokenService(req.userId, token, platform);

    return res.status(200).json(result);
});

export const getPublicProfile = asyncHandler(async (req: Request, res: Response) => {
    const profile = await getPublicProfileService(String(req.params.username), req.userId);

    return res.status(200).json({
        success: true,
        profile,
    });
});

export const updateProfilePreferences = asyncHandler(async (req: Request, res: Response) => {
    if (!req.userId) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    const profile = await updateProfilePreferencesService(req.userId, req.body);

    return res.status(200).json({
        success: true,
        ...profile,
    });
});

export const deleteAccount = asyncHandler(async (req: Request, res: Response) => {
    if (!req.userId) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    const result = await deleteAccountService(req.userId);

    return res.status(200).json(result);
});

