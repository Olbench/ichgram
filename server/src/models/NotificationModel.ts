import { Schema, model, type Document, type Types } from 'mongoose';

export interface INotification extends Document {
    user: Types.ObjectId;
    type: 'like' | 'comment' | 'follow';
    content: string;
    read: boolean;
    relatedUser?: Types.ObjectId;
    relatedPost?: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        type: {
            type: String,
            required: true,
            enum: ['like', 'comment', 'follow'],
        },
        content: {
            type: String,
            required: true,
            maxlength: [200, 'Notification content too long'],
        },
        read: {
            type: Boolean,
            default: false,
        },
        relatedUser: {
            type: Schema.Types.ObjectId,
            ref: 'User',
        },
        relatedPost: {
            type: Schema.Types.ObjectId,
            ref: 'Post',
        },
    },
    { timestamps: true }
);

// Index for efficient queries
notificationSchema.index({ user: 1, read: 1, createdAt: -1 });

export const Notification = model<INotification>('Notification', notificationSchema);
