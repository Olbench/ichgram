import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
// import dns from "node:dns";
import { connectDB } from './config/db.js'; 
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import postRoutes from './routes/postRoutes.js';
import commentRoutes from './routes/commentRoutes.js';
import likeRoutes from './routes/likeRoutes.js';
import followRoutes from './routes/followRoutes.js';
import searchRoutes from './routes/searchRoutes.js';
import { errorHandler, notFound } from './middlewares/errorMiddleware.js';
import { getErrorMessage } from './utils/error.js';


// dns.setServers(["8.8.8.8", "1.1.1.1"]);
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const BASE_URL = `http://localhost:${PORT}`;

// Мидлвары
app.use(cors());
app.use(express.json());
app.use('/api/comments', commentRoutes);
app.use('/api/likes', likeRoutes);
app.use('/api/follows', followRoutes);
app.use('/api/search', searchRoutes);

// Маршруты
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes);

app.get('/', (_req, res) => {
    res.json({ message: 'Main page of InstaClone API' });
});

app.use(notFound);
app.use(errorHandler);

// Запуск сервера
const start = async () => {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log(`Server running on ${BASE_URL}`);
        });
    } catch (error: unknown) {
        console.error(`Error starting server: ${getErrorMessage(error)}`);
    }
};

start();
