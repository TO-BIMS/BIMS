// @vitest-environment node
import { ApiError } from '@repo/api';
import { Attendance, Cohort, ReportExport, Schedule, Student } from '@repo/db';
import { kstDateToUtc } from '@repo/utils';
import ExcelJS from 'exceljs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GET as listExports } from '@/app/api/reports/exports/route';
import { POST as preview } from '@/app/api/reports/preview/route';
import { POST as exportReport } from '@/app/api/reports/route';
import { requireAdmin } from '@/lib/auth';
import type { ReportPreviewRequest } from '@/lib/schema/reports';
import { recordAudit } from '@/lib/server/audit';
import { buildReportData } from '@/lib/server/reports';

const COHORT_ID = 'cccccccccccccccccccccccc';
const ADMIN_ID = 'dddddddddddddddddddddddd';
const NOW = new Date('2026-12-17T14:00:00+09:00');
const SETTINGS = { attendanceRateMin: 80, consecutiveAbsenceAlert: 3, lateCountAlert: 4 };

vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth', () => ({ requireAdmin: vi.fn() }));
vi.mock('@/lib/server/audit', () => ({ recordAudit: vi.fn() }));
vi.mock('@/lib/server/settings', () => ({
  getOperationSettings: vi.fn(async () => ({
    attendanceRateMin: 80,
    consecutiveAbsenceAlert: 3,
    lateCountAlert: 4,
  })),
}));
vi.mock('@/lib/server/admin-users', () => ({
  findAdminNames: vi.fn(async () => new Map([['dddddddddddddddddddddddd', '데모 관리자']])),
}));
vi.mock('@repo/db', () => ({
  connectDB: vi.fn(),
  Cohort: { findById: vi.fn(), find: vi.fn() },
  Course: { findById: vi.fn(() => ({ lean: async () => ({ name: '프론트엔드' }) })) },
  Student: { find: vi.fn() },
  Schedule: { find: vi.fn() },
  Attendance: { find: vi.fn() },
  ReportExport: { create: vi.fn(), find: vi.fn(), countDocuments: vi.fn() },
}));

const lean = (value: unknown) => ({ lean: vi.fn().mockResolvedValue(value) });
const student = (name: string, overrides: Record<string, unknown> = {}) => ({
  _id: name,
  name,
  email: `${name}@example.com`,
  phone: '01012341234',
  gender: 'MALE',
  status: 'ENROLLED',
  userId: null,
  ...overrides,
});
const dropped = (name: string, type: string, date: string) =>
  student(name, {
    status: 'DROPPED',
    drop: { type, reason: `${name} 사유`, droppedAt: kstDateToUtc(date) },
  });
const classOn = (date: string) => ({
  _id: date,
  startAt: new Date(`${date}T09:00:00+09:00`),
  endAt: new Date(`${date}T18:00:00+09:00`),
});
const record = (studentId: string, scheduleId: string, finalStatus: string) => ({
  studentId,
  scheduleId,
  finalStatus,
  source: 'ADMIN',
});

const body = { type: 'ATTENDANCE_RATE', cohortId: COHORT_ID, from: '2026-11-30', to: '2026-12-31' };
const build = (overrides: Partial<ReportPreviewRequest>) =>
  buildReportData({ ...body, ...overrides } as ReportPreviewRequest, SETTINGS, '데모 관리자', NOW);
const post = (handler: typeof preview, payload: object) =>
  handler(
    new Request('http://localhost/api/reports', { method: 'POST', body: JSON.stringify(payload) }),
  );
const metricsOf = (data: { metrics: { label: string; value: string }[] }) =>
  Object.fromEntries(data.metrics.map(({ label, value }) => [label, value]));

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(requireAdmin).mockResolvedValue({
    session: { user: { id: ADMIN_ID, name: '데모 관리자' } },
    role: 'admin',
  } as never);
  vi.mocked(Cohort.findById).mockReturnValue(
    lean({ _id: COHORT_ID, name: 'FE 16기', courseId: 'c', capacity: 30 }) as never,
  );
  vi.mocked(Student.find).mockReturnValue({
    sort: () =>
      lean([
        student('가나다'),
        student('라마바', { status: 'ON_LEAVE', phone: undefined, gender: undefined }),
        student('복귀자', {
          userId: 'u',
          drop: { type: 'DROP_OUT', reason: 'x', droppedAt: kstDateToUtc('2026-12-02') },
        }),
        dropped('하차자', 'DROP_OUT', '2026-12-02'),
        dropped('이전하차', 'DROP_OUT', '2026-11-01'),
        dropped('취소자', 'PRE_START', '2026-10-01'),
      ]),
  } as never);
  vi.mocked(Schedule.find).mockReturnValue({
    sort: () => lean([classOn('2026-11-30'), classOn('2026-12-01'), classOn('2026-12-02')]),
  } as never);
  vi.mocked(Attendance.find).mockReturnValue(
    lean([
      record('가나다', '2026-11-30', 'PRESENT'),
      record('가나다', '2026-12-01', 'EXCUSED'),
      record('가나다', '2026-12-02', 'LATE'),
      record('라마바', '2026-11-30', 'PRESENT'),
      record('복귀자', '2026-11-30', 'EARLY_LEAVE'),
      record('하차자', '2026-11-30', 'LATE'),
    ]) as never,
  );
  vi.mocked(ReportExport.create).mockResolvedValue({} as never);
});

describe('보고서 내용 (14번)', () => {
  it('to가 미래여도 어제까지의 수업만, to가 과거면 그날까지 조회한다', async () => {
    await build({});
    await build({ to: '2026-12-10' });
    const ranges = vi
      .mocked(Schedule.find)
      .mock.calls.map(
        ([filter]) => (filter as unknown as { startAt: { $gte: Date; $lt: Date } }).startAt,
      );
    expect(ranges).toEqual([
      { $gte: kstDateToUtc('2026-11-30'), $lt: kstDateToUtc('2026-12-17') },
      { $gte: kstDateToUtc('2026-11-30'), $lt: kstDateToUtc('2026-12-11') },
    ]);
  });

  it('개인별 출석률: 휴학·하차 표시, 미확인 = 결석, 하차자는 하차 전 수업까지이고 기준 미달에서 뺀다', async () => {
    const data = await build({});
    expect(data.tables[0]!.rows).toEqual([
      ['가나다', 3, 1, 1, 0, 0, 1, 0, 100, '-'],
      ['라마바 (휴학)', 3, 1, 0, 0, 0, 0, 2, 33.3, '출석률'],
      ['복귀자', 3, 0, 0, 1, 0, 0, 2, 33.3, '출석률'],
      ['하차자 (하차)', 2, 0, 1, 0, 0, 0, 1, 50, '-'],
    ]);
    expect(data.tables[0]!.footnote).toBe('보고 기간 안의 수업으로 판정');
    expect(metricsOf(data)).toEqual({
      '대상 인원': '4명',
      수업일수: '3일',
      '평균 출석률': '54.2%',
      '기준 미달 인원': '2명',
    });
  });

  it('월별 출결: 달마다 표 하나, 둘째 달부터 새 페이지', async () => {
    const data = await build({ type: 'MONTHLY_ATTENDANCE' });
    expect(data.tables.map(({ title, newPage }) => [title, newPage])).toEqual([
      ['2026년 11월', false],
      ['2026년 12월', true],
    ]);
    expect(data.tables[1]!.columns.map((column) => column.header).slice(0, 3)).toEqual([
      '이름',
      '1',
      '2',
    ]);
    expect(data.tables[1]!.rows[0]).toEqual(['가나다', '◎', '△', 0, 1, 0, 0, 1, 0]);
    // 12-02 0시에 하차: 12-01은 미확인, 12-02는 빈칸이고 미확인으로 세지 않는다
    expect(data.tables[1]!.rows[3]).toEqual(['하차자 (하차)', '?', '', 0, 0, 0, 0, 0, 1]);
    expect(data.tables[1]!.rows).toHaveLength(4);
    expect(metricsOf(data)['미확인 건수']).toBe('5건');
  });

  it('수업일수 0이면 출석률 "-"이고 기준 미달이 아니다', async () => {
    vi.mocked(Schedule.find).mockReturnValue({ sort: () => lean([]) } as never);
    vi.mocked(Attendance.find).mockReturnValue(lean([]) as never);
    const data = await build({});
    expect(data.tables[0]!.rows[0]!.slice(-2)).toEqual(['-', '-']);
    expect(metricsOf(data)).toMatchObject({ '평균 출석률': '-', '기준 미달 인원': '0명' });
  });

  it('하차: 기간 안 DROP_OUT만, 분모는 기수 전체, 개강 전 취소는 별도 표(기수 전체)', async () => {
    const data = await build({ type: 'DROPOUTS' });
    // 등록 = 재적·휴학·복귀 3 + DROP_OUT 2, 하차율 = 1 / 5
    expect(metricsOf(data)).toEqual({
      정원: '30명',
      '등록 인원': '5명',
      '하차 인원': '1명',
      하차율: '20.0%',
    });
    expect(data.tables[0]!.rows).toEqual([['하차자 사유', 1]]);
    expect(data.tables[1]!.rows).toEqual([['하차자', '2026-12-02', '하차', '하차자 사유']]);
    expect(data.tables[2]!).toMatchObject({
      title: '개강 전 취소 (기수 전체)',
      rows: [['취소자', '2026-10-01', '취소자 사유']],
    });
  });

  it('명단: 전화번호는 기본 마스킹, 빈 값은 "-"', async () => {
    const masked = await build({ type: 'ROSTER' });
    expect(masked.tables[0]!.rows).toEqual([
      ['가나다', '가나다@example.com', '010-****-1234', '남', '재적'],
      ['라마바 (휴학)', '라마바@example.com', '-', '-', '휴학'],
      ['복귀자', '복귀자@example.com', '010-****-1234', '남', '재적'],
    ]);
    const full = await build({ type: 'ROSTER', maskPhone: false });
    expect(full.tables[0]!.rows[0]![2]).toBe('010-1234-1234');
  });
});

describe('보고서 API (14번)', () => {
  it('Excel 내보내기: 파일 이름·기록·감사 로그, 숫자는 보고서 내용과 같다', async () => {
    const response = await post(exportReport, { ...body, format: 'XLSX', note: '특이사항 메모' });
    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Disposition')).toBe(
      `attachment; filename*=UTF-8''${encodeURIComponent('개인별 출석률_FE 16기_2026-11-30_2026-12-31.xlsx')}`,
    );

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(await response.arrayBuffer());
    expect(workbook.worksheets).toHaveLength(1);
    const rows = workbook.worksheets[0]!.getSheetValues().map((row) =>
      (row as unknown[] | undefined)?.slice(1),
    );
    const data = await buildReportData(
      body as ReportPreviewRequest,
      SETTINGS,
      '데모 관리자',
      new Date(),
    );
    for (const row of data.tables[0]!.rows) {
      expect(rows).toContainEqual(row);
    }
    expect(rows).toContainEqual(['특이사항 메모']);

    expect(ReportExport.create).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        format: 'XLSX',
        periodFrom: kstDateToUtc('2026-11-30'),
        periodTo: kstDateToUtc('2026-12-31'),
        exportedBy: ADMIN_ID,
      }),
    );
    expect(recordAudit).toHaveBeenCalledExactlyOnceWith(expect.anything(), {
      action: 'REPORT',
      summary: 'FE 16기 개인별 출석률 Excel 내보내기',
    });
  });

  it('미리보기: 4종 모두 inline PDF, 기록과 감사 로그 없음', async () => {
    for (const type of ['MONTHLY_ATTENDANCE', 'ATTENDANCE_RATE', 'DROPOUTS', 'ROSTER']) {
      // 월별 출결 현황은 한 달씩만 받는다
      const response = await post(preview, { ...body, from: '2026-12-01', type });
      expect(response.headers.get('Content-Type')).toBe('application/pdf');
      expect(response.headers.get('Content-Disposition')).toBe('inline');
      expect((await response.text()).slice(0, 5)).toBe('%PDF-');
    }
    expect(ReportExport.create).not.toHaveBeenCalled();
    expect(recordAudit).not.toHaveBeenCalled();
  });

  it('허용하지 않는 형식 400, 없는 기수 404, 권한 없음 403: 기록하지 않는다', async () => {
    const codeOf = async (response: Response) =>
      ((await response.json()) as { error: { code: string } }).error.code;
    for (const payload of [
      { ...body, type: 'DROPOUTS', format: 'XLSX' },
      { ...body, type: 'ROSTER', format: 'PDF' },
    ]) {
      expect(await codeOf(await post(exportReport, payload))).toBe('UNSUPPORTED_FORMAT');
    }
    vi.mocked(Cohort.findById).mockReturnValue(lean(null) as never);
    expect((await post(exportReport, { ...body, format: 'PDF' })).status).toBe(404);
    vi.mocked(requireAdmin).mockRejectedValue(new ApiError(403, 'FORBIDDEN', '권한이 없습니다.'));
    expect((await post(exportReport, { ...body, format: 'PDF' })).status).toBe(403);
    expect((await post(preview, body)).status).toBe(403);
    expect(ReportExport.create).not.toHaveBeenCalled();
  });

  it('기록 저장에 실패하면 파일을 주지 않고 500, 감사 로그도 없다', async () => {
    vi.mocked(ReportExport.create).mockRejectedValue(new Error('db'));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect((await post(exportReport, { ...body, format: 'XLSX' })).status).toBe(500);
    expect(recordAudit).not.toHaveBeenCalled();
  });

  it('내보내기 기록 목록: 기수·관리자 이름과 KST 날짜', async () => {
    vi.mocked(ReportExport.find).mockReturnValue({
      sort: () => ({
        skip: () => ({
          limit: () =>
            lean([
              {
                _id: 'eeeeeeeeeeeeeeeeeeeeeeee',
                type: 'ROSTER',
                cohortId: COHORT_ID,
                format: 'XLSX',
                periodFrom: kstDateToUtc('2026-11-30'),
                periodTo: kstDateToUtc('2026-12-31'),
                exportedBy: ADMIN_ID,
                exportedAt: NOW,
              },
            ]),
        }),
      }),
    } as never);
    vi.mocked(ReportExport.countDocuments).mockResolvedValue(1);
    vi.mocked(Cohort.find).mockReturnValue(lean([{ _id: COHORT_ID, name: 'FE 16기' }]) as never);
    const response = await listExports(
      new Request('http://localhost/api/reports/exports?type=ROSTER'),
    );
    expect(await response.json()).toMatchObject({
      data: [
        {
          cohortName: 'FE 16기',
          periodFrom: '2026-11-30',
          periodTo: '2026-12-31',
          exportedBy: { id: ADMIN_ID, name: '데모 관리자' },
        },
      ],
      page: { total: 1 },
    });
    expect(ReportExport.find).toHaveBeenCalledWith({ type: 'ROSTER' });
  });
});
