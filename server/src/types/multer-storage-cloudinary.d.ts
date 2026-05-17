declare module 'multer-storage-cloudinary' {
  import { StorageEngine } from 'multer';
  import type { Request } from 'express';
  import type { v2 as CloudinaryV2 } from 'cloudinary';

  interface ParamsConfig {
    folder?: string;
    format?: string;
    allowed_formats?: string[];
    public_id?: string;
    [key: string]: unknown;
  }

  interface Options {
    cloudinary: typeof CloudinaryV2;
    params?:
      | ParamsConfig
      | ((req: Request, file: Express.Multer.File) => Promise<ParamsConfig> | ParamsConfig);
  }

  export class CloudinaryStorage implements StorageEngine {
    constructor(options: Options);
    _handleFile: StorageEngine['_handleFile'];
    _removeFile: StorageEngine['_removeFile'];
  }
}
