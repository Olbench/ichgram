import mongoose, { Schema, model, type Document, type Types } from "mongoose";

export interface IComment extends Document {
    post: Types.ObjectId;
    author: Types.ObjectId;
    text: string;
    likesCount: number;
    createdAt: Date;
    updatedAt: Date;
}

const commentSchema = new Schema<IComment>({
    post: {
        type: Schema.Types.ObjectId,
        ref: 'Post',
        required: true
    },
    author: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    text: {
        type: String,
        required: [true, 'Comment text is required'],
        trim: true,
        maxlength: [1000, 'Comment too long']
    },
    likesCount: {
        type: Number,
        default: 0
    }
}, { timestamps: true });

export const Comment = model<IComment>('Comment', commentSchema);