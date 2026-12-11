import { describe, expect, it } from 'vitest';

import { attendanceSourceSchema } from './attendance-source-schema';
import { entryResultSchema } from './entry-result-schema';
import { exitResultSchema } from './exit-result-schema';
import { finalStatusSchema } from './final-status-schema';
import { scanResultSchema } from './scan-result-schema';

describe('08번 출결 enum', () => {
  it('값이 명세와 같다', () => {
    expect(entryResultSchema.options).toEqual(['PRESENT', 'LATE']);
    expect(exitResultSchema.options).toEqual(['CHECKED_OUT', 'EARLY_LEAVE']);
    expect(scanResultSchema.options).toEqual(['PRESENT', 'LATE', 'EARLY_LEAVE', 'CHECKED_OUT']);
    expect(finalStatusSchema.options).toEqual([
      'PRESENT',
      'LATE',
      'EARLY_LEAVE',
      'ABSENT',
      'EXCUSED',
      'UNCONFIRMED',
    ]);
    expect(attendanceSourceSchema.options).toEqual(['QR', 'ADMIN', 'EXTERNAL']);
  });
});
