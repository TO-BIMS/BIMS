import { useMutation } from '@tanstack/react-query';

import { requestMemberUpload, uploadToPresignedUrl } from '@/api/uploads';

/**
 * 회원 이미지 업로드 (12번 "업로드 흐름"): 발급 요청 → presigned URL로 PUT.
 * 돌려준 key는 글·프로필을 저장할 때, publicUrl은 에디터 미리보기로 쓴다.
 */
export const useUploadMemberImage = (purpose: 'BOARD' | 'PROFILE') =>
  useMutation({
    mutationFn: async (file: File) => {
      const { uploadUrl, key, publicUrl } = await requestMemberUpload({
        purpose,
        fileName: file.name,
        mime: file.type,
        size: file.size,
      });
      await uploadToPresignedUrl(uploadUrl, file);
      return { key, publicUrl };
    },
  });
