import { z } from 'zod';

// 성공 응답 `{ data: T }` (00번 "API 응답 형식"). 응답 스키마는 data 안의 모양만 정의하고 이 래퍼로 감싼다.
export const dataResponse = <T extends z.ZodType>(schema: T) => z.object({ data: schema });
