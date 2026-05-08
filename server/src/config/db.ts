import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const mongoUrl = process.env.MONGO_URL;

export const connectDB = async () => {
    if (!mongoUrl) {
        throw new Error('MONGO_URL is not defined in .env')
    };

    try {
        await mongoose.connect(mongoUrl)
        console.log('MongoDb successfully connected via Mongoose')
    } catch (error) {
        console.error('MongoDB connection error:', error);
        process.exit(1); // Остановка приложения при ошибке подключения
    }
};
