import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "../firebase";

/**
 * Upload a file to Firebase Storage and return the public URL.
 * @param {File} file - File to upload.
 * @param {string} path - Storage folder path (example: "aadhar/" or "foodImages/").
 * @param {string} uid - User ID to keep file names unique.
 * @returns {Promise<string>} - File download URL.
 */
export async function uploadFile(file, path, uid) {
  if (!file) return null;

  const storageRef = ref(storage, `${path}/${uid}_${file.name}`);
  await uploadBytes(storageRef, file);
  const url = await getDownloadURL(storageRef);
  return url;
}
