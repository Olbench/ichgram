import { Schema, model, type Document, type Types } from 'mongoose';

export interface IFollow extends Document {
    follower: Types.ObjectId;
    following: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const followSchema = new Schema<IFollow>(
    {
        follower: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        following: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
    },
    { timestamps: true }
);

followSchema.index({ follower: 1, following: 1 }, { unique: true });

export const Follow = model<IFollow>('Follow', followSchema);
