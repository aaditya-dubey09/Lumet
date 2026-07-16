import multer from 'multer';

const storage = multer.memoryStorage();

const fileFilter: multer.Options['fileFilter'] = (_req, file, callback) => {
    if (file.mimetype.startsWith('image/')) {
        callback(null, true);
        return;
    }

    callback(new Error('Only image uploads are allowed'));
};

export const imageUpload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024,
    },
});