import { REPORT_FORMATS } from '@repo/db/constants';
import { z } from 'zod';

/** 14번 `ReportFormat`: 1차는 PDF·XLSX. DOCX는 enum에만 있고 받지 않는다 */
export const reportFormatSchema = z.enum(REPORT_FORMATS).exclude(['DOCX']);

// 같은 이름의 `@repo/db/constants` ReportFormat(DOCX 포함)과 달리 1차 API가 받는 값만 담는다.
export type ReportFormat = z.infer<typeof reportFormatSchema>;
