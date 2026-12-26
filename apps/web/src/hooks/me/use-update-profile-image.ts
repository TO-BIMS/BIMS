import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useUploadMemberImage } from '@/hooks/uploads';
import { clearExpiredMe } from '@/lib/utils/auth';

import { useUpdateMe } from './use-update-me';

/** 프로필 이미지 저장. 파일이면 올린 뒤 저장하고, null이면 삭제한다 */
export const useUpdateProfileImage = () => {
  const queryClient = useQueryClient();
  const upload = useUploadMemberImage('PROFILE');
  const updateMe = useUpdateMe();

  return useMutation({
    mutationFn: async (file: File | null) => {
      const image = file ? (await upload.mutateAsync(file)).key : null;
      return updateMe.mutateAsync({ image });
    },
    onError: (error) => clearExpiredMe(queryClient, error),
  });
};
