import { z } from 'zod';

/** 10번 `BoardAuthor` */
export const boardAuthorSchema = z.object({
  /** 탈퇴면 null → 화면 "탈퇴한 사용자" */
  nickname: z.string().nullable(),
  /** 연동 수강생의 기수 이름(DROPPED 제외, 기수 시작일 오름차순). 아니면 []. 탈퇴면 [] */
  badges: z.array(z.string()),
  withdrawn: z.boolean(),
});

export type BoardAuthor = z.infer<typeof boardAuthorSchema>;
