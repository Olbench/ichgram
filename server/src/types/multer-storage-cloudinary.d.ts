declare module 'multer-storage-cloudinary' {
  import { StorageEngine } from 'multer';
  import { ConfigOptions } from 'cloudinary';

  interface Options {
    cloudinary: any; // Можно уточнить до v2 ConfigOptions, если используете новую версию
    params?: {
      folder?: string;
      format?: string;
      allowed_formats?: string[];
      public_id?: (req: any, file: any) => string;
      [key: string]: any;
    };
  }

  export class CloudinaryStorage implements StorageEngine {
    constructor(options: Options);
    _handleFile(req: any, file: any, callback: any): void;
    _removeFile(req: any, file: any, callback: any): void;
  }
}