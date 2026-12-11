import { REPORT_TYPES } from '@repo/db/constants';
import { z } from 'zod';

/** 14번 `ReportType`. 타입은 `@repo/db/constants`의 `ReportType` */
export const reportTypeSchema = z.enum(REPORT_TYPES);
