import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import multer from 'multer';

import {
  ALLOWED_IMAGE_TYPES,
  MAX_FILES,
  MAX_FILE_SIZE,
  UPLOAD_DIRECTORY,
} from '../constants/upload.constants.js';

const createUploadPath = (resource: string) => {
  const now = new Date();

  const year = now.getFullYear().toString();

  const month = String(
    now.getMonth() + 1,
  ).padStart(2, '0');

  const uploadPath = path.join(
    process.cwd(),
    UPLOAD_DIRECTORY,
    resource,
    year,
    month,
  );

  console.log('[UPLOAD MIDDLEWARE] Creating upload path:', uploadPath);
  fs.mkdirSync(uploadPath, {
    recursive: true,
  });

  console.log('[UPLOAD MIDDLEWARE] Upload path created successfully');
  return {
    uploadPath,
    relativePath: `${resource}/${year}/${month}`,
  };
};

const createStorage = (resource: string) =>
  multer.diskStorage({
    destination: (_req, _file, cb) => {
      console.log('[UPLOAD MIDDLEWARE] Determining destination for file');
      const { uploadPath } = createUploadPath(
        resource,
      );

      console.log('[UPLOAD MIDDLEWARE] Destination path:', uploadPath);
      cb(null, uploadPath);
    },

    filename: (_req, file, cb) => {
      const filename = `${crypto.randomUUID()}${path.extname(
        file.originalname,
      )}`;
      console.log('[UPLOAD MIDDLEWARE] Generating filename:', filename);
      console.log('[UPLOAD MIDDLEWARE] Original filename:', file.originalname);
      cb(
        null,
        filename,
      );
    },
  });

const fileFilter: multer.Options['fileFilter'] = (
  _req,
  file,
  cb,
) => {
  console.log('[UPLOAD MIDDLEWARE] File filter checking:', file.mimetype);
  console.log('[UPLOAD MIDDLEWARE] File originalname:', file.originalname);
  
  let mimeType = file.mimetype;
  
  if (mimeType === 'application/octet-stream') {
    const ext = path.extname(file.originalname).toLowerCase();
    const extensionToMime: Record<string, string> = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.webp': 'image/webp',
      '.avif': 'image/avif',
    };
    
    if (extensionToMime[ext]) {
      mimeType = extensionToMime[ext];
      console.log('[UPLOAD MIDDLEWARE] Detected MIME type from extension:', mimeType);
    }
  }
  
  if (
    !ALLOWED_IMAGE_TYPES.includes(
      mimeType as
        | (typeof ALLOWED_IMAGE_TYPES)[number],
    )
  ) {
    console.log('[UPLOAD MIDDLEWARE] File type rejected:', mimeType);
    return cb(
      new Error(
        'Only JPG, PNG, WEBP and AVIF images are allowed.',
      ),
    );
  }

  console.log('[UPLOAD MIDDLEWARE] File type accepted');
  cb(null, true);
};

export const upload = multer({
  storage: createStorage('products'),

  fileFilter,

  limits: {
    fileSize: MAX_FILE_SIZE,
    files: MAX_FILES,
  },
});

export const createUploadMiddleware = (
  resource: string,
) =>
  multer({
    storage: createStorage(resource),

    fileFilter,

    limits: {
      fileSize: MAX_FILE_SIZE,
      files: MAX_FILES,
    },
  });