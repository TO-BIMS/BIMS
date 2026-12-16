import { BOARD_REPORT_STATUSES, BOARD_REPORT_TARGET_TYPES } from '@repo/db/constants';
import { adminPageQuerySchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 10번 `AdminBoardReportListQuery`. 생략하면 전체 */
export const adminBoardReportListQuerySchema = adminPageQuerySchema.extend({
  status: z.enum(BOARD_REPORT_STATUSES).optional(),
  targetType: z.enum(BOARD_REPORT_TARGET_TYPES).optional(),
});

export type AdminBoardReportListQuery = z.input<typeof adminBoardReportListQuerySchema>;
