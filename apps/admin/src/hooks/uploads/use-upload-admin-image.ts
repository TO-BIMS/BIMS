import type { UploadPurpose } from '@repo/db/schemas';
import { useMutation } from '@tanstack/react-query';

import { requestAdminUpload, uploadToPresignedUrl } from '@/api/uploads';

export const useUploadAdminImage = (purpose: UploadPurpose) =>
  useMutation({
    mutationFn: async (file: File) => {
      const { uploadUrl, key, publicUrl } = await requestAdminUpload({
        purpose,
        fileName: file.name,
        mime: file.type,
        size: file.size,
      });
      await uploadToPresignedUrl(uploadUrl, file);
      return { key, publicUrl };
    },
  });
