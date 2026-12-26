import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { getCohorts } from '@/api/cohorts';
import { exportReport, getReportExports, previewReport } from '@/api/reports';
import { REPORT_PREVIEW_STORAGE_KEY } from '@/lib/constants';
import type { AdminCohortListItem } from '@/lib/schema/cohorts';
import type { ReportExport, ReportRequest } from '@/lib/schema/reports';
import { downloadFile } from '@/lib/utils/file';

import { ReportExports } from './report-exports';
import { ReportForm } from './report-form';
import { ReportPreview } from './report-preview';

const push = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('@/api/cohorts', () => ({ getCohorts: vi.fn() }));
vi.mock('@/api/reports', () => ({
  exportReport: vi.fn(),
  getReportExports: vi.fn(),
  previewReport: vi.fn(),
}));
vi.mock('@/lib/utils/file', () => ({ downloadFile: vi.fn() }));

const TODAY = '2026-12-26';
const RUNNING = '64b0000000000000000000c1';
const ENDED = '64b0000000000000000000c2';
const cohorts = [
  { id: RUNNING, name: 'FE 16기', startDate: '2026-11-02', endDate: '2027-02-26' },
  { id: ENDED, name: 'BE 15기', startDate: '2026-03-02', endDate: '2026-08-28' },
] as AdminCohortListItem[];
const monthly: ReportRequest = {
  type: 'MONTHLY_ATTENDANCE',
  cohortId: RUNNING,
  from: '2026-12-01',
  to: '2026-12-31',
  format: 'PDF',
};
const record: ReportExport = {
  id: '64b0000000000000000000e1',
  type: 'MONTHLY_ATTENDANCE',
  cohortId: RUNNING,
  cohortName: 'FE 16기',
  format: 'PDF',
  periodFrom: '2026-12-01',
  periodTo: '2026-12-31',
  exportedBy: { id: '64b0000000000000000000d1', name: '이수진' },
  exportedAt: '2026-12-26T01:24:00.000Z',
};

let container: HTMLDivElement;
let root: Root;

const flush = () => act(async () => new Promise<void>((resolve) => setTimeout(resolve, 0)));
const render = async (node: ReactNode) => {
  await act(async () =>
    root.render(
      <QueryClientProvider
        client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        {node}
      </QueryClientProvider>,
    ),
  );
  await flush();
};
const button = (text: string) =>
  [...container.querySelectorAll('button')].find((element) => element.textContent === text)!;
const click = async (element: HTMLElement) => {
  await act(async () => element.click());
  await flush();
};
const field = (name: string) =>
  container.querySelector<HTMLInputElement>(`[name="${name}"]:not([type="radio"])`);
const radio = (value: string) =>
  container.querySelector<HTMLInputElement>(`input[type="radio"][value="${value}"]`)!;
const formats = () =>
  [...container.querySelectorAll<HTMLInputElement>('[name="format"]')].map((input) => input.value);
const fill = async (name: string, value: string) => {
  const element = field(name)!;
  await act(async () => {
    // React가 입력을 알아채도록 원래 setter로 넣는다
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value')!.set!.call(
      element,
      value,
    );
    const eventName = element.tagName === 'SELECT' ? 'change' : 'input';
    element.dispatchEvent(new Event(eventName, { bubbles: true }));
  });
  await flush();
};
const blur = async (name: string) => {
  await act(async () => {
    field(name)!.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
  });
  await flush();
};
const alerts = () => [...container.querySelectorAll('[role="alert"]')].map((el) => el.textContent);
const saved = () => JSON.parse(sessionStorage.getItem(REPORT_PREVIEW_STORAGE_KEY) ?? 'null');

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  // jsdom에는 임시 주소 함수가 없다
  URL.createObjectURL = vi.fn(() => 'blob:test');
  URL.revokeObjectURL = vi.fn();
});
beforeEach(() => {
  vi.clearAllMocks();
  sessionStorage.clear();
  vi.mocked(getCohorts).mockResolvedValue(cohorts);
  vi.mocked(exportReport).mockResolvedValue({ file: new Blob(['x']), fileName: '보고서.pdf' });
  vi.mocked(previewReport).mockResolvedValue(new Blob(['pdf']));
  container = document.body.appendChild(document.createElement('div'));
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});

describe('보고서 출력 (ADM-19)', () => {
  beforeEach(() => render(<ReportForm today={TODAY} />));

  it('기수를 고르기 전에는 달을 고를 수 없고 내보내지 않는다', async () => {
    expect(field('month')!.disabled).toBe(true);
    await click(button('내보내기'));
    expect(alerts()).toEqual(['기수를 선택해 주세요.']);
    expect(exportReport).not.toHaveBeenCalled();
  });

  it('기수를 바꾸면 달이 기본값으로 돌아가고, 칸을 나가기만 하면 그대로다', async () => {
    await fill('cohortId', RUNNING);
    expect(field('month')!.disabled).toBe(false);
    expect(field('month')!.value).toBe('2026-12');

    await fill('month', '2027-01');
    await blur('cohortId');
    expect(field('month')!.value).toBe('2027-01');

    await fill('cohortId', ENDED);
    expect(field('month')!.value).toBe('2026-08');
    await fill('cohortId', RUNNING);
    expect(field('month')!.value).toBe('2026-12');
  });

  it('고른 달의 1일 ~ 말일을 보내고, 서버가 정한 이름으로 저장한다', async () => {
    await fill('cohortId', RUNNING);
    await fill('month', '2026-11');
    await click(button('내보내기'));
    expect(vi.mocked(exportReport).mock.calls[0]![0]).toEqual({
      ...monthly,
      from: '2026-11-01',
      to: '2026-11-30',
    });
    expect(downloadFile).toHaveBeenCalledWith(expect.any(Blob), '보고서.pdf');
  });

  it('종류마다 기간 칸과 형식이 다르고, 쓸 수 없는 형식은 첫 형식으로 바꾼다', async () => {
    expect(formats()).toEqual(['PDF', 'XLSX']);
    expect(field('from')).toBeNull();
    await click(radio('XLSX'));

    await click(radio('ATTENDANCE_RATE'));
    expect(radio('XLSX').checked).toBe(true);
    expect(field('month')).toBeNull();
    expect([field('from')!.value, field('to')!.value]).toEqual(['2026-12-01', '2026-12-31']);

    await click(radio('DROPOUTS'));
    expect(formats()).toEqual(['PDF']);
    expect(radio('PDF').checked).toBe(true);
    expect(field('from')).not.toBeNull();
    expect(field('maskPhone')).toBeNull();

    await click(radio('ROSTER'));
    expect(formats()).toEqual(['XLSX']);
    expect(radio('XLSX').checked).toBe(true);
    expect(field('from')).toBeNull();
    expect(field('month')).toBeNull();
  });

  it('수강생 명단은 오늘과 마스킹 여부를 보낸다', async () => {
    await fill('cohortId', RUNNING);
    await click(radio('ROSTER'));
    expect(field('maskPhone')!.checked).toBe(true);
    await click(field('maskPhone')!);
    await click(button('내보내기'));
    expect(vi.mocked(exportReport).mock.calls[0]![0]).toEqual({
      type: 'ROSTER',
      cohortId: RUNNING,
      from: TODAY,
      to: TODAY,
      format: 'XLSX',
      maskPhone: false,
    });
  });

  it('366일이 넘는 기간은 막고, 시작일을 고치면 오류를 지운다', async () => {
    await fill('cohortId', RUNNING);
    await click(radio('ATTENDANCE_RATE'));
    await fill('from', '2025-12-30');
    await click(button('내보내기'));
    expect(alerts()).toEqual(['기간은 시작일부터 366일 이내여야 합니다.']);
    expect(exportReport).not.toHaveBeenCalled();

    await fill('from', '2025-12-31');
    expect(alerts()).toEqual([]);
  });

  it('만드는 동안 두 버튼을 막고, 실패하면 서버 문구를 보여 준다', async () => {
    let fail: (error: Error) => void = () => {};
    vi.mocked(exportReport).mockReturnValue(new Promise((_, reject) => (fail = reject)));
    await fill('cohortId', RUNNING);
    await click(button('내보내기'));
    expect(button('만드는 중…').disabled).toBe(true);
    expect(button('서식 미리보기').disabled).toBe(true);

    await act(async () => fail(new Error('기수를 찾을 수 없습니다.')));
    await flush();
    expect(alerts()).toEqual(['기수를 찾을 수 없습니다.']);
    expect(button('내보내기').disabled).toBe(false);
    expect(downloadFile).not.toHaveBeenCalled();
  });

  it('미리보기로 고른 값을 주소가 아니라 보관함으로 넘긴다', async () => {
    await fill('cohortId', RUNNING);
    await fill('note', '12월 24일 휴강');
    await click(button('서식 미리보기'));
    expect(push).toHaveBeenCalledWith('/reports/preview');
    expect(saved()).toEqual({ ...monthly, note: '12월 24일 휴강' });
    expect(exportReport).not.toHaveBeenCalled();
  });
});

it('미리보기에서 돌아오면 값을 되살리고 보관함을 비운다', async () => {
  const request = {
    ...monthly,
    from: '2026-11-01',
    to: '2026-11-30',
    format: 'XLSX',
    note: '메모',
  };
  sessionStorage.setItem(REPORT_PREVIEW_STORAGE_KEY, JSON.stringify(request));
  await render(<ReportForm today={TODAY} />);
  expect(field('cohortId')!.value).toBe(RUNNING);
  expect(field('month')!.value).toBe('2026-11');
  expect(radio('XLSX').checked).toBe(true);
  expect(field('note')!.value).toBe('메모');
  expect(saved()).toBeNull();
});

it.each([
  ['ATTENDANCE_RATE', 'PDF'],
  ['DROPOUTS', 'PDF'],
  ['ROSTER', 'XLSX'],
] as const)('%s 미리보기에서 돌아와 월별로 바꾸면 이번 달을 내보낸다', async (type, format) => {
  sessionStorage.setItem(REPORT_PREVIEW_STORAGE_KEY, JSON.stringify({ ...monthly, type, format }));
  await render(<ReportForm today={TODAY} />);
  await click(radio('MONTHLY_ATTENDANCE'));
  expect(field('month')!.value).toBe('2026-12');
  await click(button('내보내기'));
  expect(vi.mocked(exportReport).mock.calls[0]?.[0]).toEqual({ ...monthly, format });
});

it('기수를 고르지 않고 종류만 바꿔 내보내면 기수 안내만 나온다', async () => {
  await render(<ReportForm today={TODAY} />);
  await click(radio('ROSTER'));
  await click(radio('MONTHLY_ATTENDANCE'));
  await click(button('내보내기'));
  expect(alerts()).toEqual(['기수를 선택해 주세요.']);
  expect(exportReport).not.toHaveBeenCalled();
});

it('내보내면 기록 목록을 다시 불러온다', async () => {
  vi.mocked(getReportExports).mockResolvedValue({
    data: [],
    page: { page: 1, limit: 20, total: 0, totalPages: 0 },
  });
  await render(
    <>
      <ReportForm today={TODAY} />
      <ReportExports query={{ page: 1 }} />
    </>,
  );
  expect(container.textContent).toContain('내보낸 기록이 없습니다.');
  await fill('cohortId', RUNNING);
  await click(button('내보내기'));
  expect(getReportExports).toHaveBeenCalledTimes(2);
});

it('내보내기 기록: 일시(KST), 보고서, 기수 · 기간, 형식, 이름만', async () => {
  vi.mocked(getReportExports).mockResolvedValue({
    data: [record, { ...record, id: '2', type: 'ROSTER', format: 'XLSX' }],
    page: { page: 1, limit: 20, total: 21, totalPages: 2 },
  });
  await render(<ReportExports query={{ page: 1 }} />);
  const rows = [...container.querySelectorAll('tbody tr')].map((row) =>
    [...row.querySelectorAll('td')].map((cell) => cell.textContent),
  );
  expect(rows).toEqual([
    ['2026-12-26 / 10:24', '월별 출결 현황', 'FE 16기 · 2026-12', 'PDF', '이수진'],
    ['2026-12-26 / 10:24', '수강생 명단', 'FE 16기', 'Excel', '이수진'],
  ]);
  expect(container.querySelector('a[href="/reports?page=2"]')).not.toBeNull();
});

describe('서식 미리보기 (ADM-20)', () => {
  const open = async (request: ReportRequest) => {
    sessionStorage.setItem(REPORT_PREVIEW_STORAGE_KEY, JSON.stringify(request));
    await render(<ReportPreview />);
  };

  it('받은 PDF를 도구 막대 없이 보여 주고, 떠나면 임시 주소를 해제한다', async () => {
    await open(monthly);
    const { format, ...previewRequest } = monthly;
    expect(vi.mocked(previewReport).mock.calls[0]![0]).toEqual(previewRequest);
    expect(container.querySelector('h1')!.textContent).toBe('서식 미리보기 · 월별 출결 현황');
    expect(container.textContent).toContain('A4 가로 · 실제 내보내기 파일과 같은 모양입니다.');
    const frame = container.querySelector('iframe')!;
    expect(frame.src).toBe('blob:test#toolbar=0');
    expect(frame.title).toBe('서식 미리보기 · 월별 출결 현황');

    // 닫아도 보관함은 남아 있어야 출력 화면이 값을 되살린다
    expect(container.querySelector('a')!.getAttribute('href')).toBe('/reports');
    expect(saved()).toEqual({ ...previewRequest, format });
    await act(async () => root.render(null));
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:test');
  });

  it('Excel이면 안내가 다르고, 넘겨받은 값 그대로 내보낸다', async () => {
    const roster: ReportRequest = { ...monthly, type: 'ROSTER', format: 'XLSX', maskPhone: false };
    await open(roster);
    expect(container.textContent).toContain('A4 세로 · 내용은 Excel 파일과 같고 모양은 다릅니다.');
    await click(button('내보내기'));
    expect(vi.mocked(exportReport).mock.calls[0]![0]).toEqual(roster);
    expect(downloadFile).toHaveBeenCalledWith(expect.any(Blob), '보고서.pdf');
  });

  it('미리보기를 만들지 못하면 서버 문구와 다시 시도를 보여 준다', async () => {
    vi.mocked(previewReport).mockRejectedValue(new Error('기수를 찾을 수 없습니다.'));
    await open(monthly);
    await vi.waitFor(() => expect(container.textContent).toContain('기수를 찾을 수 없습니다.'));
    expect(button('다시 시도')).toBeDefined();
    expect(container.querySelector('iframe')).toBeNull();
  });

  it('넘겨받은 값이 없으면 안내만 보여 준다', async () => {
    await render(<ReportPreview />);
    expect(container.textContent).toBe(
      '미리볼 내용이 없습니다. 보고서 출력에서 서식 미리보기를 눌러 주세요.',
    );
    expect(previewReport).not.toHaveBeenCalled();
  });
});
