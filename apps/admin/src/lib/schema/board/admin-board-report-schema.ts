import { BOARD_REPORT_STATUSES, BOARD_REPORT_TARGET_TYPES } from '@repo/db/constants';
import { adminRefSchema, idSchema, isoDateTimeSchema, pageResponse } from '@repo/db/schemas';
import { z } from 'zod';

import { adminBoardAuthorSchema } from './admin-board-author-schema';

/** 10번 `AdminBoardReport` (GET /api/board/reports, ADM-16 "신고" 탭) */
export const adminBoardReportSchema = z.object({
  id: idSchema,
  targetType: z.enum(BOARD_REPORT_TARGET_TYPES),
  /** 댓글 신고면 그 댓글이 달린 글 */
  post: z.object({ id: idSchema, title: z.string() }),
  /** 글 신고면 null */
  comment: z.object({ id: idSchema, content: z.string() }).nullable(),
  targetAuthor: adminBoardAuthorSchema,
  /** 지금 상태 */
  targetState: z.enum(['VISIBLE', 'HIDDEN', 'DELETED']),
  /** 탈퇴했으면 withdrawn: true */
  reporter: adminBoardAuthorSchema,
  reason: z.string(),
  status: z.enum(BOARD_REPORT_STATUSES),
  handledBy: adminRefSchema.nullable(),
  handledAt: isoDateTimeSchema.nullable(),
  /** 신고 시각 */
  createdAt: isoDateTimeSchema,
});

export type AdminBoardReport = z.infer<typeof adminBoardReportSchema>;

export const adminBoardReportPageSchema = pageResponse(adminBoardReportSchema);

export type AdminBoardReportPage = z.infer<typeof adminBoardReportPageSchema>;
