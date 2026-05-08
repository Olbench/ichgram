import { Schema, model, type Document, type Types } from "mongoose";

export interface ILike extends Document {
    user: Types.ObjectId;
    targetId: Types.ObjectId; 
    targetType: 'Post' | 'Comment';
    createdAt: Date;
}

const likeSchema = new Schema<ILike>({
    user: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    targetId: {
        type: Schema.Types.ObjectId,
        required: true,
        refPath: 'targetType'
    },
    targetType: {
        type: String,
        required: true,
        enum: ['Post', 'Comment']
    }
}, { timestamps: true });

// Обновим индекс для уникальности лайка от одного пользователя на одну сущность
likeSchema.index({ user: 1, targetId: 1, targetType: 1 }, { unique: true });

export const Like = model<ILike>('Like', likeSchema);
