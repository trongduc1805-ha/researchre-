import { put } from '@vercel/blob';
import type { PutBlobResult } from '@vercel/blob';

/**
 * Uploads a file to Vercel Blob storage directly from the client.
 * This function encapsulates the token and upload logic, inspired by server-side
 * upload patterns for simplicity and security within a client-side context.
 *
 * @param file The file object to upload.
 * @param prefix An optional folder/prefix for organizing files in the blob store.
 * @returns A Promise that resolves with the result of the blob upload.
 * @throws {Error} If the BLOB_READ_WRITE_TOKEN is not configured via environment variables.
 */
export async function uploadFile(file: File, prefix: string = 'uploads'): Promise<PutBlobResult> {
  const token = process.env.BLOB_READ_WRITE_TOKEN;

  if (!token) {
    throw new Error("Lỗi cấu hình: Không cung cấp Vercel Blob Token. Không thể tải tệp lên.");
  }

  // Sanitize filename to prevent path traversal issues and remove special characters.
  const sanitizedFilename = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const blobPath = `${prefix}/${Date.now()}-${sanitizedFilename}`;

  const blob = await put(blobPath, file, {
    access: 'public',
    token: token,
    addRandomSuffix: false, // We use a timestamp for uniqueness instead.
  });

  return blob;
}
