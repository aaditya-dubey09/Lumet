import { RequestHandler } from 'express';

export const asyncHandler = (func: RequestHandler): RequestHandler => {
    return (req, res, next) => {
        Promise.resolve(func(req, res, next)).catch((err) => next(err));
    };
};