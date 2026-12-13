import {
  BOARD_IMAGE_SIZE_MESSAGE,
  BOARD_IMAGE_TYPE_MESSAGE,
  BOARD_IMAGE_TYPES,
  MEMBER_IMAGE_MAX_BYTES,
} from '@/lib/constants';

/** 게시판 첨부 이미지 검사. 통과하면 null, 아니면 화면에 보여 줄 문구 */
export const validateBoardImage = (file: Pick<File, 'type' | 'size'>): string | null => {
  if (!BOARD_IMAGE_TYPES.includes(file.type)) return BOARD_IMAGE_TYPE_MESSAGE;
  if (file.size > MEMBER_IMAGE_MAX_BYTES) return BOARD_IMAGE_SIZE_MESSAGE;
  return null;
};
