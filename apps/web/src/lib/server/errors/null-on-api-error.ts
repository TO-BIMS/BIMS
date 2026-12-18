import 'server-only';

import { ApiError } from '@repo/api';

/**
 * page(서버)의 `.catch`용: 우리가 던진 ApiError(401·403·404 등)면 null, 그 밖의 오류는 다시 던진다.
 * DB 장애 같은 오류까지 "권한 없음·없는 글"로 숨기지 않고 에러 화면으로 넘기기 위해서다.
 */
export const nullOnApiError = (error: unknown) => {
  if (error instanceof ApiError) return null;
  throw error;
};
