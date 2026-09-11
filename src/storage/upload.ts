import { readFile } from "node:fs/promises";
import path from "node:path";
import axios from "axios";

/**
 * Uploads the rendered reel to public storage so Instagram's Graph API can
 * fetch it by URL (the publish flow does not accept direct binary uploads).
 * Point STORAGE_UPLOAD_URL at whatever object storage you use (S3, GCS,
 * Cloudinary, etc.) behind a small upload endpoint that returns the public URL.
 */
export async function uploadReel(
  filePath: string,
  uploadUrl: string,
  apiKey: string,
  publicBaseUrl: string,
): Promise<string> {
  const fileBuffer = await readFile(filePath);
  const fileName = path.basename(filePath);

  const response = await axios.post(uploadUrl, fileBuffer, {
    headers: {
      "Content-Type": "video/mp4",
      "X-File-Name": fileName,
      ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
    },
    maxBodyLength: Infinity,
    maxContentLength: Infinity,
  });

  const publicPath = response.data?.path ?? fileName;
  return new URL(publicPath, publicBaseUrl).toString();
}
