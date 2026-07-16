import { NextFunction, Request, Response } from "express";

interface CustomError extends Error {
    statusCode?: number;
}

export const errorMiddleware = (err: CustomError, req: Request ,res: Response, next: NextFunction) => {

    err.statusCode = err.statusCode || 500;
    err.message = err.message || "Internal Server Error";

    res.status(err.statusCode).json({
        success: false,
        errMessage: err.message,
    });
}