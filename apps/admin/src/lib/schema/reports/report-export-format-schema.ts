import { REPORT_FORMATS } from '@repo/db/constants';
import { z } from 'zod';

/** 14번 `ReportExportFormat`: 1차 API가 받는 형식(PDF·XLSX). DOCX는 DB enum에만 있고 받지 않는다 */
export const reportExportFormatSchema = z.enum(REPORT_FORMATS).exclude(['DOCX']);

export type ReportExportFormat = z.infer<typeof reportExportFormatSchema>;
