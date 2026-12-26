import type { UploadPurpose } from '@repo/db/schemas';

import { ADMIN_IMAGE_UPLOAD_MESSAGE } from '@/lib/constants';
import { validateAdminImage } from '@/lib/utils/image';

import { useUploadAdminImage } from './use-upload-admin-image';

/** 이미지를 검사한 뒤 올린다. 실패하면 onError에 문구를 넘기고 undefined를 돌려준다 */
export const useCheckedImageUpload = (purpose: UploadPurpose) => {
  const { mutateAsync, isPending } = useUploadAdminImage(purpose);

  const upload = async (file: File, onError: (message: string) => void) => {
    const invalidMessage = await validateAdminImage(file);
    if (invalidMessage) {
      onError(invalidMessage);
      return undefined;
    }

    try {
      return await mutateAsync(file);
    } catch {
      onError(ADMIN_IMAGE_UPLOAD_MESSAGE);
      return undefined;
    }
  };

  return { upload, isPending };
};
