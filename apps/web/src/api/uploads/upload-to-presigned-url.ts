import axios from 'axios';

/**
 * 발급받은 presigned URL로 파일을 R2에 PUT한다 (12번 "업로드 흐름" 3단계).
 * 우리 BE(/api)가 아니라 R2로 보내므로 axiosInstance(쿠키·/api baseURL)를 쓰지 않는다.
 * 발급 API(requestMemberUpload)와 한 흐름이라 같은 관심사 폴더에 둔다.
 */
export const uploadToPresignedUrl = async (uploadUrl: string, file: File): Promise<void> => {
  await axios.put(uploadUrl, file, { headers: { 'Content-Type': file.type } });
};
