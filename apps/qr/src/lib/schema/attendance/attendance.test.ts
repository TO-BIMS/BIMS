import { qrMeSchema } from './qr-me-schema';
import { scanRequestSchema } from './scan-request-schema';
import { scanResponseSchema } from './scan-response-schema';

const ID = '6751a1b2c3d4e5f6a7b8c9d0';
const at = '2026-12-11T00:00:00.000Z';

describe('08번 qr', () => {
  it('QrMe: NOT_STUDENT는 cohorts [], today·myAttendance null 가능', () => {
    expect(
      qrMeSchema.safeParse({ state: 'NOT_STUDENT', serverTime: at, cohorts: [] }).success,
    ).toBe(true);
    expect(
      qrMeSchema.safeParse({
        state: 'ACTIVE',
        serverTime: at,
        cohorts: [
          {
            cohortId: ID,
            cohortName: 'FE 16기',
            qrPayload: 'https://qr.example.com/?t=abc',
            today: null,
            myAttendance: null,
          },
        ],
      }).success,
    ).toBe(true);
  });

  it('ScanRequest: payload 1~500자, 다른 필드가 있으면 실패(strict)', () => {
    expect(scanRequestSchema.safeParse({ payload: 'x' }).success).toBe(true);
    expect(scanRequestSchema.safeParse({ payload: '' }).success).toBe(false);
    expect(scanRequestSchema.safeParse({ payload: 'x'.repeat(501) }).success).toBe(false);
    expect(scanRequestSchema.safeParse({ payload: 'x', scannedAt: at }).success).toBe(false);
  });

  it('ScanResponse: result는 4개 값', () => {
    const response = {
      cohortName: 'FE 16기',
      result: 'LATE',
      at,
      checkInAt: at,
      entryResult: 'LATE',
    };
    expect(scanResponseSchema.safeParse(response).success).toBe(true);
    expect(scanResponseSchema.safeParse({ ...response, result: 'ABSENT' }).success).toBe(false);
  });
});
