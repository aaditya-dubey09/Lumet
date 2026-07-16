import { Readable } from 'node:stream';
import { cloudinary } from '../configs/cloudinary.config.js';

export const uploadBufferToCloudinary = async (buffer: Buffer, folder: string) => {
    return await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder,
                resource_type: 'image',
            },
            (error, result) => {
                if (error || !result) {
                    reject(error ?? new Error('Image upload failed'));
                    return;
                }

                resolve({
                    secure_url: result.secure_url,
                    public_id: result.public_id,
                });
            }
        );

        Readable.from(buffer).pipe(stream);
    });
};