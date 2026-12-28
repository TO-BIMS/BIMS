import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { createApplication } from '@/api/applications';
import { ApiError } from '@/api/core';
import { requestApplicationUpload, uploadToPresignedUrl } from '@/api/uploads';
import { trackEvent } from '@/lib/analytics';
import type { ApplyForm } from '@/lib/schema/applications';
import { createFile } from '@/tests/create-file';

import { ApplyContent } from './apply-content';

const push = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('@/api/applications', () => ({ createApplication: vi.fn() }));
vi.mock('@/api/uploads', () => ({
  requestApplicationUpload: vi.fn(),
  uploadToPresignedUrl: vi.fn(),
}));
vi.mock('@/lib/analytics', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  trackEvent: vi.fn(),
}));

const ID = '6751a1b2c3d4e5f6a7b8c9d0';
const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const applyForm: ApplyForm = {
  course: {
    slug: 'frontend',
    code: 'FE',
    name: '프론트엔드 개발자 과정',
    thumbnailUrl: 'https://cdn.example.com/fe.webp',
  },
  cohort: {
    id: ID,
    number: 16,
    name: 'FE 16기',
    recruitState: 'OPEN',
    recruitStartAt: '2026-12-01T00:00:00.000Z',
    recruitEndAt: '2027-02-28T14:59:00.000Z',
    startDate: '2027-03-09',
    endDate: '2027-08-28',
    classTime: { days: ['MON', 'TUE'], start: '09:00', end: '18:00' },
    capacity: 30,
  },
  options: { portfolio: 'OPTIONAL', essay: 'OPTIONAL' },
};

let container: HTMLDivElement;
let root: Root;
const scrollIntoView = vi.fn();

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  // jsdom에는 scrollIntoView가 없다
  Element.prototype.scrollIntoView = scrollIntoView;
});
beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(createApplication).mockResolvedValue({ ok: true });
  vi.mocked(requestApplicationUpload).mockResolvedValue({
    uploadUrl: 'https://r2.example.com/put',
    key: 'temp/a.docx',
    publicUrl: null,
  });
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  vi.useRealTimers();
  act(() => root.unmount());
  container.remove();
});

const render = (overrides: Partial<ApplyForm> = {}) =>
  act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <ApplyContent {...applyForm} {...overrides} />
      </QueryClientProvider>,
    ),
  );
const field = (name: string) => container.querySelector<HTMLInputElement>(`[name="${name}"]`)!;
const labelOf = (name: string) => field(name)?.labels?.[0]?.textContent;
const errorOf = (name: string) =>
  field(name)
    .getAttribute('aria-describedby')
    ?.split(' ')
    .map((id) => document.getElementById(id)?.textContent)
    .join(' ');
const submitButton = () => container.querySelector<HTMLButtonElement>('button[type="submit"]')!;
const topNotice = () => container.querySelector('form > div:first-child > [role="alert"]');

/** React가 입력을 알아채도록 브라우저의 원래 값 설정 함수로 넣는다 */
const fill = (name: string, value: string) => {
  const element = field(name);
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value')!.set!.call(
    element,
    value,
  );
  element.dispatchEvent(new Event('input', { bubbles: true }));
};

const fillForm = (file?: File) =>
  act(async () => {
    fill('name', '홍길동');
    fill('email', 'a@example.com');
    fill('emailConfirm', 'a@example.com');
    if (file) {
      Object.defineProperty(field('portfolio'), 'files', { value: [file], configurable: true });
      field('portfolio').dispatchEvent(new Event('change', { bubbles: true }));
    }
    container.querySelectorAll<HTMLInputElement>('[type="checkbox"]').forEach((box) => box.click());
  });
const pdfFile = () => createFile('%PDF-1.7', 'cv.pdf');
const docxFile = () => createFile('PK\x03\x04 word/document.xml', 'cv.docx');
const submit = () => act(async () => submitButton().click());

describe('ApplyContent', () => {
  it.each([
    ['REQUIRED', 'OPTIONAL', '포트폴리오(필수)', '자소서 · 지원 이유와 바라는 목표 (선택)'],
    ['OPTIONAL', 'OFF', '포트폴리오 (선택)', undefined],
    ['OFF', 'REQUIRED', undefined, '자소서 · 지원 이유와 바라는 목표(필수)'],
  ] as const)(
    '모집 옵션대로 칸을 보여 준다: 포트폴리오 %s, 자소서 %s',
    async (portfolio, essay, portfolioLabel, essayLabel) => {
      await render({ options: { portfolio, essay } });

      expect(labelOf('portfolio')).toBe(portfolioLabel);
      expect(labelOf('essay')).toBe(essayLabel);
    },
  );

  it('체크박스 두 개를 모두 켜야 제출 버튼이 켜진다', async () => {
    await render();
    const boxes = container.querySelectorAll<HTMLInputElement>('[type="checkbox"]');
    expect(submitButton().disabled).toBe(true);

    await act(async () => boxes[0]!.click());
    expect(submitButton().disabled).toBe(true);

    await act(async () => boxes[1]!.click());
    expect(submitButton().disabled).toBe(false);
  });

  it.each(['UPCOMING', 'CLOSED'] as const)(
    '모집 기간이 아니면 안내 카드만 보여 준다: %s',
    async (recruitState) => {
      await render({ cohort: { ...applyForm.cohort, recruitState } });

      expect(container.textContent).toContain('모집 기간이 아닙니다');
      expect(container.querySelector('h1')?.textContent).toBe('수강신청');
      expect(container.querySelector('form, aside, button')).toBeNull();
      expect(container.textContent).not.toContain('로그인은 필요 없습니다');
    },
  );
});

describe('포트폴리오 파일 검사', () => {
  const pick = (file: File) =>
    act(async () => {
      Object.defineProperty(field('portfolio'), 'files', { value: [file], configurable: true });
      field('portfolio').dispatchEvent(new Event('change', { bubbles: true }));
    });
  const drop = (file: File) =>
    act(async () => {
      const event = new Event('drop', { bubbles: true });
      Object.defineProperty(event, 'dataTransfer', { value: { files: [file] } });
      container.querySelector('input[type="file"] + div')!.dispatchEvent(event);
    });

  it.each([
    ['고르기', pick],
    ['끌어다 놓기', drop],
  ])('%s: 맞지 않는 파일은 바로 거절하고, 맞는 파일은 첨부한다', async (_name, attach) => {
    await render();

    await attach(new File(['x'], 'photo.png'));
    await vi.waitFor(() =>
      expect(errorOf('portfolio')).toContain('pdf, docx 파일만 올릴 수 있습니다'),
    );
    expect(container.textContent).not.toContain('photo.png');

    await attach(pdfFile());
    await vi.waitFor(() => expect(container.textContent).toContain('cv.pdf'));
    expect(container.textContent).not.toContain('pdf, docx 파일만 올릴 수 있습니다');
  });
});

describe('수강신청 제출', () => {
  it('File.type이 빈 docx도 같은 MIME으로 발급·업로드한 뒤 신청을 저장한다', async () => {
    await render();
    await fillForm(docxFile());
    await submit();
    await vi.waitFor(() => expect(push).toHaveBeenCalledWith(`/apply/${ID}/done`));

    expect(requestApplicationUpload).toHaveBeenCalledWith({
      purpose: 'PORTFOLIO',
      fileName: 'cv.docx',
      mime: DOCX_MIME,
      size: docxFile().size,
    });
    const [uploadUrl, uploaded] = vi.mocked(uploadToPresignedUrl).mock.calls[0]!;
    expect(uploadUrl).toBe('https://r2.example.com/put');
    expect(uploaded).toMatchObject({ type: DOCX_MIME, size: docxFile().size });
    // 저장 요청에 emailConfirm·File·빈 자소서가 없다
    expect(JSON.parse(JSON.stringify(vi.mocked(createApplication).mock.calls[0]![0]))).toEqual({
      cohortId: ID,
      name: '홍길동',
      email: 'a@example.com',
      portfolioKey: 'temp/a.docx',
      agreeApplication: true,
      realEmailConfirmed: true,
      website: '',
    });
    expect(vi.mocked(uploadToPresignedUrl).mock.invocationCallOrder[0]).toBeLessThan(
      vi.mocked(createApplication).mock.invocationCallOrder[0]!,
    );
    expect(vi.mocked(trackEvent).mock.calls).toEqual([['enroll_submit']]);
  });

  it('진행 중과 성공 뒤에는 버튼을 막아 한 번만 저장한다', async () => {
    let finish = (_value: { ok: true }) => {};
    vi.mocked(createApplication).mockReturnValue(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    await render();
    await fillForm();
    await act(async () => {
      submitButton().click();
      submitButton().click();
    });
    await vi.waitFor(() => expect(submitButton().disabled).toBe(true));
    expect(submitButton().textContent).toBe('접수 중…');

    await act(async () => finish({ ok: true }));
    await vi.waitFor(() => expect(push).toHaveBeenCalled());
    expect(submitButton().disabled).toBe(true);
    expect(submitButton().textContent).toBe('접수 중…');
    expect(createApplication).toHaveBeenCalledTimes(1);
    expect(requestApplicationUpload).not.toHaveBeenCalled();
  });

  it('R2 업로드가 실패하면 저장하지 않고 포트폴리오 칸에 보여 준다', async () => {
    let failUpload = () => {};
    vi.mocked(uploadToPresignedUrl).mockReturnValue(
      new Promise((_resolve, reject) => {
        failUpload = () => reject(new Error('Network Error'));
      }),
    );
    await render();
    await fillForm(pdfFile());
    await submit();
    await vi.waitFor(() => expect(uploadToPresignedUrl).toHaveBeenCalled());
    expect(submitButton().textContent).toBe('접수 중…');
    await act(async () => failUpload());

    await vi.waitFor(() =>
      expect(errorOf('portfolio')).toBe('파일을 올리지 못했습니다. 다시 시도해 주세요.'),
    );
    expect(createApplication).not.toHaveBeenCalled();
    expect(topNotice()).toBeNull();
    expect(submitButton().disabled).toBe(false);
    expect(submitButton().textContent).toBe('제출하기');
  });

  it('업로드 주소 발급의 mime·size 오류는 포트폴리오 칸에 보여 준다', async () => {
    const message = '10MB 이하 파일만 올릴 수 있습니다';
    vi.mocked(requestApplicationUpload).mockRejectedValue(
      new ApiError(400, {
        code: 'VALIDATION_ERROR',
        message: '입력값을 확인해 주세요.',
        fields: { size: message },
      }),
    );
    await render();
    await fillForm(pdfFile());
    await submit();

    await vi.waitFor(() => expect(errorOf('portfolio')).toBe(message));
    expect(topNotice()).toBeNull();
  });

  it('409는 서버 문구를 맨 위에 보여 주고 그곳으로 스크롤하며, 입력한 값은 남긴다', async () => {
    const message = '이미 이 기수에 지원하셨습니다.';
    vi.mocked(createApplication).mockRejectedValue(
      new ApiError(409, { code: 'ALREADY_APPLIED', message }),
    );
    await render();
    await fillForm();
    await submit();

    await vi.waitFor(() => expect(topNotice()?.textContent).toBe(message));
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(field('email').value).toBe('a@example.com');
    expect(submitButton().disabled).toBe(false);
    expect(push).not.toHaveBeenCalled();
    expect(trackEvent).not.toHaveBeenCalled();
  });

  it('화면에 없는 칸의 오류는 맨 위에 보여 준다', async () => {
    vi.mocked(createApplication).mockRejectedValue(
      new ApiError(400, {
        code: 'VALIDATION_ERROR',
        message: '입력값을 확인해 주세요.',
        fields: { portfolioKey: '포트폴리오 파일을 첨부해 주세요.' },
      }),
    );
    await render({ options: { portfolio: 'OFF', essay: 'OFF' } });
    await fillForm();
    await submit();

    await vi.waitFor(() => expect(topNotice()?.textContent).toBe('입력값을 확인해 주세요.'));
  });

  it.each([
    ['신청 저장', undefined],
    ['업로드 주소 발급', pdfFile()],
  ])('%s의 요청 제한은 버튼 바로 아래에 보여 주고 끝나면 다시 연다', async (_name, file) => {
    vi.useFakeTimers();
    const rateLimited = new ApiError(429, {
      code: 'RATE_LIMITED',
      message: '잠시 후 다시 시도해 주세요.',
      retryAfterSec: 90,
    });
    vi.mocked(file ? requestApplicationUpload : createApplication).mockRejectedValue(rateLimited);
    const passSeconds = (seconds: number) =>
      act(async () => {
        await vi.advanceTimersByTimeAsync(seconds * 1000);
      });
    await render();
    await fillForm(file);
    await submit();

    await passSeconds(1);
    expect(submitButton().nextElementSibling?.textContent).toBe(
      '잠시 후 다시 시도해 주세요.약 2분 후 다시 시도할 수 있습니다',
    );
    expect(topNotice()).toBeNull();
    expect(submitButton().disabled).toBe(true);

    // 남은 시간은 1분마다 줄어든다
    await passSeconds(60);
    await passSeconds(30);
    expect(submitButton().nextElementSibling?.textContent).toBe('');
    expect(submitButton().disabled).toBe(false);
  });
});
