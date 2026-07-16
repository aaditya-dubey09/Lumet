import 'dotenv/config';
import express from 'express';
import { connectDB } from './configs/db.config.js';
import { getFirebaseApp } from './configs/firebase.config.js';

connectDB();
getFirebaseApp();
const app = express();
app.use(express.json());

// Routes
import rateLimiter from './middleware/rateLimiter.js';
import { errorMiddleware } from './middleware/error.middlware.js';
import userRoutes from './routes/user.routes.js';
import blogRoutes from './routes/blogs.routes.js';
import commentRoutes from './routes/comments.routes.js';
import interactionRoutes from './routes/interaction.routes.js';
import uploadRoutes from './routes/upload.routes.js';

app.use('/api/', rateLimiter);
app.use('/api/auth', userRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api', commentRoutes);
app.use('/api/interactions', interactionRoutes);
app.use('/api/uploads', uploadRoutes);

// Render health check
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'OK', timestamp: new Date() });
});

app.use(errorMiddleware);

const PORT = process.env.PORT;
app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});
