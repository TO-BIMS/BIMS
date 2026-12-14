import { apiErrors } from '@repo/api';

// 10번 "API 스키마" 에러 표: 없음·숨김·삭제된 글·댓글
export const postNotFound = () => apiErrors.notFound('삭제되었거나 존재하지 않는 글입니다.');
