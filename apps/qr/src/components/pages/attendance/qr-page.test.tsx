import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { getQrMe, scanQr } from '@/api/attendance';
import { ApiError } from '@/api/core';
import { trackEvent } from '@/lib/analytics';
import type { QrMe, ScanResponse } from '@/lib/schema/attendance';

import { QrPage } from './qr-page';

const camera = vi.hoisted(() => ({
  start: vi.fn(),
  stop: vi.fn(),
  destroy: vi.fn(),
  read: (_result: { data: string }) => {},
}));

vi.mock('@/api/attendance', () => ({ getQrMe: vi.fn(), scanQr: vi.fn() }));
vi.mock('@/lib/analytics', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/analytics')>()),
  trackEvent: vi.fn(),
}));
vi.mock('qr-scanner', () => ({
  default: class {
    start = camera.start;
    stop = camera.stop;
    destroy = camera.destroy;
    constructor(_video: HTMLVideoElement, onDecode: typeof camera.read) {
      camera.read = onDecode;
    }
  },
}));

const LOGIN_URL = 'https://bims.test/login?returnTo=https%3A%2F%2Fqr.bims.test';
const PAYLOAD = 'https://qr.bims.test/?t=token';

type CohortItem = QrMe['cohorts'][number];
const cohort: CohortItem = {
  cohortId: 'a',
  cohortName: 'FE 16기',
  qrPayload: PAYLOAD,
  today: {
    scheduleId: 's',
    title: '수업',
    startAt: '2026-12-11T00:00:00.000Z',
    endAt: '2026-12-11T09:00:00.000Z',
  },
  myAttendance: null,
};
const checkedOut: CohortItem = {
  ...cohort,
  myAttendance: {
    checkInAt: '2026-12-11T00:58:00.000Z',
    entryResult: 'LATE',
    checkOutAt: '2026-12-11T06:20:00.000Z',
    exitResult: 'EARLY_LEAVE',
  },
};
const active = (...cohorts: CohortItem[]): QrMe => ({
  state: 'ACTIVE',
  serverTime: '2026-12-11T00:00:00.000Z',
  cohorts,
});
const scanned: ScanResponse = {
  cohortName: 'FE 16기',
  result: 'PRESENT',
  at: '2026-12-11T00:58:00.000Z',
  checkInAt: '2026-12-11T00:58:00.000Z',
  entryResult: 'PRESENT',
};

let container: HTMLDivElement;
let root: Root;

const assign = vi.fn();
const text = () => container.textContent;
const layer = () => container.querySelector('dialog');
const button = (name: string) =>
  [...container.querySelectorAll('button')].find((el) => el.textContent === name)!;
const click = (name: string) => act(async () => button(name).click());
const read = (data = PAYLOAD) => act(async () => camera.read({ data }));

const renderPage = async (me: QrMe) => {
  vi.mocked(getQrMe).mockResolvedValue(me);
  await act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <QrPage webBaseUrl="https://bims.test" loginUrl={LOGIN_URL} />
      </QueryClientProvider>,
    ),
  );
  await act(async () => vi.waitFor(() => expect(text()).not.toContain('불러오는 중')));
};
const openLayer = async () => {
  await click('QR 스캔하기');
  await act(async () => vi.waitFor(() => expect(camera.start).toHaveBeenCalled()));
};

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.resetAllMocks();
  camera.start.mockResolvedValue(undefined);
  vi.stubGlobal('location', { assign });
  // jsdom에는 dialog 동작이 없다
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
    this.dispatchEvent(new Event('close'));
  };
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe('QR 출결 화면 (08번, QR-01)', () => {
  it('입실 전에는 오늘 수업과 안내, QR을 보인다', async () => {
    await renderPage(active(cohort));
    expect(text()).toContain('T/O Camp FE 16기');
    expect(text()).toContain('12월 11일 (금) 09:00 ~ 18:00');
    expect(text()).toContain('아직 입실하지 않았습니다');
    expect(container.querySelector('svg title')?.textContent).toBe('FE 16기 출결 QR 코드');
    expect(text()).not.toContain('소속 기수가');
  });

  it('퇴실 뒤와 수업 없는 날에도 스캔 버튼을 막지 않고, 기수 수를 안내한다', async () => {
    await renderPage(active(checkedOut, { ...cohort, cohortId: 'b', today: null }));
    expect(text()).toContain('지각 09:58');
    expect(text()).toContain('조퇴 15:20');
    expect(text()).toContain('오늘은 수업이 없습니다');
    expect(text()).toContain('소속 기수가 2개입니다.');
    const scanButtons = [...container.querySelectorAll('button')];
    expect(scanButtons.map((el) => el.disabled)).toEqual([false, false]);
  });

  it('수강생이 아니면 안내와 홈페이지로 가는 버튼만 보인다', async () => {
    await renderPage({ ...active(), state: 'NOT_STUDENT' });
    expect(text()).toContain('수강을 확정한 수강생만 이용할 수 있습니다');
    expect(container.querySelector('a')?.getAttribute('href')).toBe('https://bims.test/');
    expect(container.querySelector('button')).toBeNull();
  });

  it('같은 QR이 두 번 읽혀도 요청은 한 번이고, 읽는 즉시 레이어를 닫고 끝날 때까지 막는다', async () => {
    let finish = (_value: ScanResponse) => {};
    vi.mocked(scanQr).mockReturnValue(new Promise((resolve) => (finish = resolve)));
    await renderPage(active(cohort));
    await openLayer();
    await act(async () => {
      camera.read({ data: PAYLOAD });
      camera.read({ data: PAYLOAD });
    });
    await read();
    expect(scanQr).toHaveBeenCalledTimes(1);
    expect(vi.mocked(scanQr).mock.calls[0]![0]).toBe(PAYLOAD);
    expect(camera.stop).toHaveBeenCalled();
    expect(layer()).toBeNull();
    // 진행 상태는 다음 차례에 화면에 반영된다
    await act(async () => vi.waitFor(() => expect(button('기록 중…').disabled).toBe(true)));

    await act(async () => finish(scanned));
    await act(async () => vi.waitFor(() => expect(button('QR 스캔하기').disabled).toBe(false)));
  });

  it('성공하면 레이어를 닫고 결과를 알린 뒤 내 출결을 다시 불러온다', async () => {
    vi.mocked(scanQr).mockResolvedValue(scanned);
    await renderPage(active(cohort));
    await openLayer();
    await read();
    expect(layer()).toBeNull();
    const notice = container.querySelector('[role="status"]');
    expect(notice?.textContent).toBe('출석 처리됐습니다09:58 · 서버 기준 시각');
    expect(document.activeElement).toBe(notice);
    expect(getQrMe).toHaveBeenCalledTimes(2);
    expect(vi.mocked(trackEvent).mock.calls).toEqual([['qr_scan']]);
  });

  it.each([
    [409, '오늘 출결이 이미 끝났습니다.', '오늘 출결이 이미 끝났습니다.'],
    [400, '입력값을 확인해 주세요.', '유효하지 않은 QR입니다.'],
    [0, '네트워크 연결을 확인해 주세요.', '네트워크 연결을 확인해 주세요.'],
  ])('실패(%i)하면 다시 보내지 않고 문구를 보인 뒤 내 출결을 다시 불러온다', async (...args) => {
    const [status, message, shown] = args;
    vi.mocked(scanQr).mockRejectedValue(new ApiError(status, { code: 'X', message }));
    await renderPage(active(cohort));
    await openLayer();
    await read();
    expect(layer()).toBeNull();
    expect(container.querySelector('[role="alert"]')?.textContent).toBe(`!${shown}`);
    expect(scanQr).toHaveBeenCalledTimes(1);
    expect(getQrMe).toHaveBeenCalledTimes(2);
    expect(trackEvent).not.toHaveBeenCalled();
    expect(assign).not.toHaveBeenCalled();
  });

  it('로그인이 풀렸으면(401) 로그인으로 보낸다', async () => {
    const error = new ApiError(401, { code: 'UNAUTHENTICATED', message: '로그인이 필요합니다.' });
    vi.mocked(scanQr).mockRejectedValue(error);
    await renderPage(active(cohort));
    await openLayer();
    await read();
    expect(assign).toHaveBeenCalledWith(LOGIN_URL);
  });

  it('닫으면 카메라를 끄고 요청하지 않는다', async () => {
    await renderPage(active(cohort));
    await openLayer();
    expect(camera.destroy).not.toHaveBeenCalled();
    await click('닫기');
    expect(layer()).toBeNull();
    expect(camera.destroy).toHaveBeenCalledTimes(1);
    expect(scanQr).not.toHaveBeenCalled();
  });

  it('카메라를 못 쓰면 안내하고, 다시 시도하면 카메라를 다시 켠다', async () => {
    camera.start.mockRejectedValueOnce('Camera not found.');
    await renderPage(active(cohort));
    await openLayer();
    expect(text()).toContain('카메라를 사용할 수 없습니다');
    await click('다시 시도');
    await act(async () => vi.waitFor(() => expect(camera.start).toHaveBeenCalledTimes(2)));
    expect(text()).not.toContain('카메라를 사용할 수 없습니다');
    expect(text()).toContain('PC 화면의 QR을 네모 안에 맞춰 주세요');
  });
});
