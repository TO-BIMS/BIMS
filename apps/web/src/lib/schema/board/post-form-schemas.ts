import { getHtmlTextLength } from '@repo/utils';
import { z } from 'zod';

import {
  BOARD_IMAGE_COUNT_MESSAGE,
  BOARD_IMAGE_MAX,
  COMMENT_CONTENT_MAX,
  POST_CONTENT_TEXT_MAX,
  POST_TITLE_MAX,
} from '@/lib/constants';
import { countHtmlImages } from '@/lib/utils/html';

// 게시글 작성·수정 규칙 (docs/specs/10 "게시판 규칙"). 화면과 서버가 같은 스키마를 쓴다.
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

// 댓글 1~500자 (docs/specs/10 "게시판 규칙")
export const commentFormSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, '댓글을 입력해 주세요.')
    .max(COMMENT_CONTENT_MAX, `댓글은 ${COMMENT_CONTENT_MAX}자 이내로 입력해 주세요.`),
});

export type CommentFormValues = z.infer<typeof commentFormSchema>;
