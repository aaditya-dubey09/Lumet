import mongoose from 'mongoose';

export const connectDB = async (): Promise<void> => {
    try {
        const instance = await mongoose.connect(process.env.MONGODB_URL || '');
        console.log(`MongoDB Connected: ${instance.connection.host}`);
    } catch (error) {
        console.error(`Database connection error: ${error}`);
        process.exit(1);
    }
};
