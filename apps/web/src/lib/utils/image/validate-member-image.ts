import {
  MEMBER_IMAGE_MAX_BYTES,
  MEMBER_IMAGE_SIZE_MESSAGE,
  MEMBER_IMAGE_TYPE_MESSAGE,
  MEMBER_IMAGE_TYPES,
} from '@/lib/constants';

/** 회원 이미지(게시판·프로필) 검사. 통과하면 null, 아니면 화면에 보여 줄 문구 */
export const validateMemberImage = (file: Pick<File, 'type' | 'size'>): string | null => {
  if (!MEMBER_IMAGE_TYPES.includes(file.type)) return MEMBER_IMAGE_TYPE_MESSAGE;
  if (file.size > MEMBER_IMAGE_MAX_BYTES) return MEMBER_IMAGE_SIZE_MESSAGE;
  return null;
};
