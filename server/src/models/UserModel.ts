import { Schema, model, type Document, type Model } from "mongoose";
import bcrypt from 'bcryptjs';

// 1. Создаем интерфейс для полей пользователя
export interface IUser extends Document {
    username: string;
    email: string;
    password: string;
    fullName?: string;
    bio?: string;
    avatar?: string;
    resetPasswordToken?: string;
    resetPasswordExpire?: Date;
    createdAt: Date;
    updatedAt: Date;
    // Определяем метод экземпляра в интерфейсе
    comparePassword(candidatePassword: string): Promise<boolean>;
    generateResetToken(): string;
}

const userSchema = new Schema<IUser>({
    username: {
        type: String,
        required: [true, 'Username is required'],
        unique: true,
        trim: true,
        minlength: [3, 'Username must be at least 3 characters'],
        maxlength: [30, 'Username cannot exceed 30 characters'],
        match: [/^[a-zA-Z0-9_.]+$/, 'Username can only contain letters, numbers, underscores and dots']
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            'Please provide a valid email address'
        ]
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters'],
        select: false, // Не возвращать пароль по умолчанию
        trim: true,
    },
    fullName: {
        type: String,
        trim: true,
        maxlength: [50, 'Full name cannot exceed 50 characters'],
        default: ''
    },
    bio: {
        type: String,
        default: '',
        maxlength: [150, 'Bio cannot exceed 150 characters'],
        trim: true
    },
    avatar: {
        type: String,
        default: ''
    },
    resetPasswordToken: {
        type: String,
        select: false
    },
    resetPasswordExpire: {
        type: Date,
        select: false
    }
}, { timestamps: true });

/**
 * ОШИБКА: "This expression is not callable. Type 'SaveOptions' has no call signatures"
 * ПРИЧИНА: В Mongoose при использовании async функций в middleware НЕ нужно использовать next().
 * Если ты указываешь next в параметрах async функции, TypeScript путается в перегрузках (overloads) 
 * и может решить, что первый аргумент — это объект опций (SaveOptions), а не функция обратного вызова.
 */
userSchema.pre('save', async function() {
    // В async функции мы просто возвращаем управление или бросаем ошибку
    if (!this.isModified('password')) return;
    
    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
    } catch (error) {
        // Ошибки в async pre-hook автоматически передаются дальше (как в next(error))
        throw error;
    }
});

// Метод для проверки пароля
userSchema.methods.comparePassword = async function(candidatePassword: string): Promise<boolean> {
    // this.password будет доступен, если при запросе мы сделали .select('+password')
    return await bcrypt.compare(candidatePassword, this.password);
};

// Метод для генерации токена сброса пароля
userSchema.methods.generateResetToken = function(): string {
    // Генерируем простой токен (в продакшене лучше использовать crypto)
    const resetToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    
    // Хешируем токен перед сохранением
    this.resetPasswordToken = bcrypt.hashSync(resetToken, 10);
    // Токен действителен 1 час
    this.resetPasswordExpire = new Date(Date.now() + 60 * 60 * 1000);
    
    return resetToken;
};

export const User = model<IUser>('User', userSchema);
