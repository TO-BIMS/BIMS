import { ADMIN_IMAGE_MAX_DIMENSIONS, IMAGE_TOO_LARGE_MESSAGE } from '@repo/db/constants';
import { isWithinDimensions } from '@repo/utils';

import {
  ADMIN_IMAGE_MAX_BYTES,
  ADMIN_IMAGE_SIZE_MESSAGE,
  ADMIN_IMAGE_TYPE_MESSAGE,
  ADMIN_IMAGE_TYPES,
} from '@/lib/constants';

export const validateAdminImage = async (file: File): Promise<string | null> => {
  if (!ADMIN_IMAGE_TYPES.includes(file.type)) return ADMIN_IMAGE_TYPE_MESSAGE;
  if (file.size > ADMIN_IMAGE_MAX_BYTES) return ADMIN_IMAGE_SIZE_MESSAGE;
  try {
    const bitmap = await createImageBitmap(file);
    const isWithin = isWithinDimensions(bitmap, ADMIN_IMAGE_MAX_DIMENSIONS);
    bitmap.close();
    return isWithin ? null : IMAGE_TOO_LARGE_MESSAGE;
  } catch {
    // 확장자만 이미지이고 내용은 그림이 아닌 파일
    return ADMIN_IMAGE_TYPE_MESSAGE;
  }
};
