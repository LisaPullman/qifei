import { HttpError } from './errors';

export interface UploadedImage {
  url: string;
  filename: string;
  size: number;
  mimeType: string;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/gif',
  'image/webp'
];

export const validateBase64Image = (base64: string): { buffer: Buffer; mimeType: string } => {
  const matches = base64.match(/^data:([A-Za-z-+/]+);base64,(.+)$/);

  if (!matches) {
    throw new HttpError('Invalid image format', 400);
  }

  const mimeType = matches[1];
  const base64Data = matches[2];

  if (!ALLOWED_MIME_TYPES.includes(mimeType)) {
    throw new HttpError(`Invalid image type. Allowed types: ${ALLOWED_MIME_TYPES.join(', ')}`, 400);
  }

  const buffer = Buffer.from(base64Data, 'base64');

  if (buffer.length > MAX_FILE_SIZE) {
    throw new HttpError(`Image size exceeds maximum allowed size of ${MAX_FILE_SIZE / 1024 / 1024}MB`, 400);
  }

  return { buffer, mimeType };
};

export const generateImageFilename = (originalName: string, mimeType: string): string => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 15);
  const ext = mimeType.split('/')[1];
  return `${timestamp}-${random}.${ext}`;
};

export const saveImageLocally = async (
  base64: string,
  filename: string
): Promise<UploadedImage> => {
  const { buffer, mimeType } = validateBase64Image(base64);

  const fs = await import('fs/promises');
  const path = await import('path');

  const uploadsDir = path.join(process.cwd(), 'uploads', 'images');
  const filepath = path.join(uploadsDir, filename);

  try {
    await fs.mkdir(uploadsDir, { recursive: true });
    await fs.writeFile(filepath, buffer);
  } catch (error) {
    throw new HttpError('Failed to save image', 500);
  }

  return {
    url: `/uploads/images/${filename}`,
    filename,
    size: buffer.length,
    mimeType
  };
};

export const deleteImage = async (url: string): Promise<void> => {
  if (!url.startsWith('/uploads/')) {
    throw new HttpError('Invalid image URL', 400);
  }

  const fs = await import('fs/promises');
  const path = await import('path');
  const filepath = path.join(process.cwd(), url);

  try {
    await fs.unlink(filepath);
  } catch {
    // Ignore errors if file doesn't exist
  }
};

export const extractDimensionsFromBase64 = (base64: string): { width: number; height: number } | null => {
  const { buffer } = validateBase64Image(base64);

  // Simple PNG dimension detection
  if (buffer.length > 8 && buffer[0] === 0x89 && buffer[1] === 0x50) {
    return {
      width: buffer.readUInt32BE(16),
      height: buffer.readUInt32BE(20)
    };
  }

  // Simple JPEG dimension detection
  if (buffer.length > 2 && buffer[0] === 0xff && buffer[1] === 0xd8) {
    for (let i = 0; i < buffer.length - 1; i++) {
      if (buffer[i] === 0xff && buffer[i + 1] === 0xc0) {
        return {
          height: buffer.readUInt16BE(i + 3),
          width: buffer.readUInt16BE(i + 5)
        };
      }
    }
  }

  return null;
};
