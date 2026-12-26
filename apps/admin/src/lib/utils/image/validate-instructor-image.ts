import {
  IMAGE_RATIO_MISMATCH_MESSAGE,
  IMAGE_RATIO_TOLERANCE_PERCENT,
  INSTRUCTOR_IMAGE_RATIOS,
} from '@repo/db/constants';
import { isWithinRatio } from '@repo/utils';

import { validateAdminImage } from './validate-admin-image';

/** 강사 이미지는 관리자 이미지 규격에 더해 비율도 본다. 1명 16:9, 2명 이상 3:4 (12번) */
export const validateInstructorImage = async (file: File, isSingle: boolean) => {
  const message = await validateAdminImage(file);
  if (message) return message;

  const bitmap = await createImageBitmap(file);
  const ratio = isSingle ? INSTRUCTOR_IMAGE_RATIOS.single : INSTRUCTOR_IMAGE_RATIOS.multiple;
  const isMatch = isWithinRatio(bitmap, ratio, IMAGE_RATIO_TOLERANCE_PERCENT);
  bitmap.close();
  return isMatch ? null : IMAGE_RATIO_MISMATCH_MESSAGE;
};
