import { z } from 'zod';

import {
  BOARD_IMAGE_COUNT_MESSAGE,
  BOARD_IMAGE_MAX,
  POST_CONTENT_TEXT_MAX,
  POST_TITLE_MAX,
} from '@/lib/constants';
import { countHtmlImages, getHtmlTextLength } from '@/lib/utils/html';

// 게시글 작성·수정 규칙 (docs/specs/10 "게시판 규칙"). 화면과 서버가 같은 스키마를 쓴다.
// SPEC: 10 명세는 파일 하나(lib/schema/board.ts)지만 AGENTS.md "한 파일 한 스키마"에 따라
// lib/schema/board/ 폴더로 나눴다. import 경로(@/lib/schema/board)는 같다.
export const postFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, '제목을 입력해 주세요.')
    .max(POST_TITLE_MAX, `제목은 ${POST_TITLE_MAX}자 이내로 입력해 주세요.`),
  contentHtml: z.string().superRefine((html, ctx) => {
    const textLength = getHtmlTextLength(html);
    if (textLength < 1) {
      ctx.addIssue({ code: 'custom', message: '본문을 입력해 주세요.' });
    } else if (textLength > POST_CONTENT_TEXT_MAX) {
      ctx.addIssue({
        code: 'custom',
        message: `본문은 ${POST_CONTENT_TEXT_MAX.toLocaleString('ko-KR')}자 이내로 입력해 주세요.`,
      });
    }
    if (countHtmlImages(html) > BOARD_IMAGE_MAX) {
      ctx.addIssue({ code: 'custom', message: BOARD_IMAGE_COUNT_MESSAGE });
    }
  }),
});

export type PostFormValues = z.infer<typeof postFormSchema>;
