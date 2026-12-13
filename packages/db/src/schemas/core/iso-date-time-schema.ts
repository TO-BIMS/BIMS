import { z } from 'zod';

/** 00번 `IsoDateTime`: ISO 8601 UTC 문자열 (예: '2026-12-11T01:00:00.000Z') */
export const isoDateTimeSchema = z.iso.datetime();

export type IsoDateTime = z.infer<typeof isoDateTimeSchema>;
