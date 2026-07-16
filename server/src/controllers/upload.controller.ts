import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler.utility.js';
import { uploadBufferToCloudinary } from '../services/upload.service.js';

export const uploadImage = asyncHandler(async (req: Request, res: Response) => {
    const file = (req as Request & { file?: { buffer: Buffer } }).file;

    if (!file) {
        return res.status(400).json({
            success: false,
            message: 'Image file is required',
        });
    }

    const folder = typeof req.body?.folder === 'string' && req.body.folder.trim() ? req.body.folder.trim() : 'lumet';
    const image = await uploadBufferToCloudinary(file.buffer, folder);

    return res.status(201).json({
        success: true,
        image,
    });
});