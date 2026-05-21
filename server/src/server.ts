import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
// import dns from "node:dns";
import { connectDB } from './config/db.js'; 
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import postRoutes from './routes/postRoutes.js';
import commentRoutes from './routes/commentRoutes.js';
import likeRoutes from './routes/likeRoutes.js';
import followRoutes from './routes/followRoutes.js';
import searchRoutes from './routes/searchRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import { errorHandler, notFound } from './middlewares/errorMiddleware.js';
import { getErrorMessage } from './utils/error.js';
import { setSocketServer } from './utils/socket.js';


// dns.setServers(["8.8.8.8", "1.1.1.1"]);
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const BASE_URL = `http://localhost:${PORT}`;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: CLIENT_URL,
        credentials: true,
    },
});

setSocketServer(io);

io.on('connection', (socket) => {
    socket.on('joinRoom', (roomId: string) => {
        socket.join(roomId);
    });

    socket.on('leaveRoom', (roomId: string) => {
        socket.leave(roomId);
    });
});

// CORS configuration
app.use(cors({
    origin: CLIENT_URL,
    credentials: true
}));

// Мидлвары
app.use(express.json());

// Маршруты
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/likes', likeRoutes);
app.use('/api/follows', followRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/messages', messageRoutes);

app.get('/', (_req, res) => {
    res.json({ message: 'Main page of InstaClone API' });
});

app.use(notFound);
app.use(errorHandler);

// Запуск сервера
const start = async () => {
    try {
        await connectDB();
        httpServer.listen(PORT, () => {
            console.log(`Server running on ${BASE_URL}`);
        });
    } catch (error: unknown) {
        console.error(`Error starting server: ${getErrorMessage(error)}`);
    }
};

start();
