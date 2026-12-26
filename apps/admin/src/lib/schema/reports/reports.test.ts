import { ID } from '../test-fixtures';
import { reportPreviewRequestSchema, reportRequestSchema } from './report-request-schema';

const body = { type: 'ROSTER', cohortId: ID, from: '2026-01-01', to: '2026-12-31', format: 'XLSX' };

describe('14번 보고서 요청', () => {
  it('format은 PDF·XLSX만 (DOCX 거부)', () => {
    expect(reportRequestSchema.safeParse(body).success).toBe(true);
    expect(reportRequestSchema.safeParse({ ...body, format: 'DOCX' }).success).toBe(false);
  });

  it('기간: to ≥ from, 최대 366일', () => {
    expect(reportRequestSchema.safeParse({ ...body, to: '2027-01-01' }).success).toBe(true);
    expect(reportRequestSchema.safeParse({ ...body, to: '2027-01-02' }).success).toBe(false);
    expect(reportRequestSchema.safeParse({ ...body, to: '2025-12-31' }).success).toBe(false);
  });

  it('월별 출결 현황만 같은 달이어야 하고, 미리보기도 같다', () => {
    const monthly = { ...body, type: 'MONTHLY_ATTENDANCE', from: '2026-12-01', to: '2026-12-31' };
    for (const schema of [reportRequestSchema, reportPreviewRequestSchema]) {
      expect(schema.safeParse(monthly).success).toBe(true);
      // 같은 12월이어도 해가 다르면 안 된다
      for (const from of ['2026-11-30', '2025-12-31']) {
        const messages = schema.safeParse({ ...monthly, from }).error?.issues.map((i) => i.message);
        expect(messages).toContain('월별 출결 현황은 한 달씩 내보낼 수 있습니다.');
      }
      for (const type of ['ATTENDANCE_RATE', 'DROPOUTS', 'ROSTER']) {
        expect(schema.safeParse({ ...body, type, to: '2027-01-01' }).success).toBe(true);
      }
    }
  });

  it('note trim 0~1000자, maskPhone 선택', () => {
    expect(reportRequestSchema.safeParse({ ...body, note: 'a'.repeat(1001) }).success).toBe(false);
    expect(reportRequestSchema.safeParse({ ...body, maskPhone: false }).success).toBe(true);
  });

  it('미리보기는 format 없이 같은 기간 검사를 한다', () => {
    const preview = { ...body, format: undefined };
    expect(reportPreviewRequestSchema.safeParse(preview).success).toBe(true);
    expect(reportPreviewRequestSchema.safeParse({ ...preview, to: '2027-01-02' }).success).toBe(
      false,
    );
  });
});
