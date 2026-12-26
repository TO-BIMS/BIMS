import axios from 'axios';

export const uploadToPresignedUrl = async (uploadUrl: string, file: File): Promise<void> => {
  await axios.put(uploadUrl, file, { headers: { 'Content-Type': file.type } });
};
