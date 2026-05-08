import multer from 'multer';
import type { Request } from 'express';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import cloudinary from '../config/cloudinary.js';

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (_req: Request, _file: Express.Multer.File) => {
    return {
      folder: 'instaclone/avatars',
      allowed_formats: ['jpg', 'png', 'jpeg'],
      public_id: `avatar-${Date.now()}`,
    };
  },
});

export const upload = multer({ storage: storage });