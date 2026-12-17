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
