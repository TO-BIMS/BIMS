import { IMAGE_RATIO_MISMATCH_MESSAGE } from '@repo/db/constants';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { getAdminUserOptions } from '@/api/admin-users';
import { createCohort, getCohorts, updateCohort } from '@/api/cohorts';
import { ApiError } from '@/api/core';
import { getCourses } from '@/api/courses';
import { requestAdminUpload, uploadToPresignedUrl } from '@/api/uploads';
import { HIDDEN_COURSE_MESSAGE } from '@/lib/constants';
import type { AdminCohortDetail, AdminCohortListItem } from '@/lib/schema/cohorts';
import type { AdminCourse } from '@/lib/schema/courses';
import { validateInstructorImage } from '@/lib/utils/image';

import { CohortForm } from './cohort-form';
import { CohortsView } from './cohorts-view';

const nav = vi.hoisted(() => ({ push: vi.fn(), refresh: vi.fn(), search: '' }));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: nav.push, refresh: nav.refresh }),
  useSearchParams: () => new URLSearchParams(nav.search),
}));
vi.mock('@/api/cohorts', () => ({
  createCohort: vi.fn(),
  getCohorts: vi.fn(),
  updateCohort: vi.fn(),
}));
vi.mock('@/api/courses', () => ({ getCourses: vi.fn() }));
vi.mock('@/api/admin-users', () => ({ getAdminUserOptions: vi.fn() }));
vi.mock('@/api/uploads', () => ({ requestAdminUpload: vi.fn(), uploadToPresignedUrl: vi.fn() }));
vi.mock('@/lib/utils/image', () => ({ validateInstructorImage: vi.fn() }));

const COURSE_ID = '64b0000000000000000000c1';
const course: AdminCourse = {
  id: COURSE_ID,
  code: 'FE',
  name: '프론트엔드',
  slug: 'fe',
  templateKey: 'fe',
  summary: '',
  thumbnailUrl: 'https://cdn.example.com/a.webp',
  order: 0,
  isVisible: true,
  cohortCount: 2,
  createdAt: '2026-12-24T01:00:00.000Z',
};
const item: AdminCohortListItem = {
  id: '64b0000000000000000000a1',
  courseId: COURSE_ID,
  courseName: '프론트엔드',
  courseCode: 'FE',
  number: 16,
  name: 'FE 16기',
  status: 'RECRUITING',
  recruitState: 'OPEN',
  recruitStartAt: '2026-11-30T15:00:00.000Z',
  recruitEndAt: '2027-02-28T14:59:59.000Z',
  startDate: '2027-03-09',
  endDate: '2027-08-28',
  capacity: 30,
  studentCount: 0,
  applicationCount: 48,
  acceptedCount: 18,
  createdAt: '2026-11-19T15:30:00.000Z',
};
const ended: AdminCohortListItem = {
  ...item,
  id: '64b0000000000000000000a2',
  name: 'FE 15기',
  number: 15,
  status: 'ENDED',
  applicationCount: null,
};
const MANAGER = { id: '64b0000000000000000000d1', name: '박하늘' };
const LEFT_MANAGER = { id: '64b0000000000000000000d2', name: '떠난매니저' };
const detail: AdminCohortDetail = {
  ...item,
  classTime: { days: ['MON', 'TUE'], start: '09:00', end: '18:00' },
  instructors: ['홍길동', '김코치'].map((name, index) => ({
    name,
    imageKey: `cms/instructors/${index}.webp`,
    imageUrl: `https://cdn.example.com/${index}.webp`,
  })),
  classManagers: [LEFT_MANAGER],
  admins: [],
  options: { portfolio: 'REQUIRED', essay: 'OPTIONAL' },
  optionsLockedAt: null,
  publicPath: '/courses/fe/16',
};
const SCHEDULE_CONFIRM =
  '내일부터의 자동 수업 일정을 다시 만듭니다. 직접 휴강 처리한 자동 일정은 휴강이 풀립니다';

let container: HTMLDivElement;
let root: Root;

const flush = () => act(async () => new Promise<void>((resolve) => setTimeout(resolve, 0)));
const render = async (node: ReactNode) => {
  await act(async () =>
    root.render(<QueryClientProvider client={new QueryClient()}>{node}</QueryClientProvider>),
  );
  await flush();
  // 기수 목록이 온 뒤에야 안내 상자가 과정을 불러온다
  await flush();
};
const renderList = (canEdit = true, isSuperAdmin = false) =>
  render(<CohortsView canEdit={canEdit} isSuperAdmin={isSuperAdmin} webUrl="https://web.test" />);
const renderForm = (cohort?: AdminCohortDetail, isSuperAdmin = false) =>
  render(<CohortForm cohort={cohort} isSuperAdmin={isSuperAdmin} webUrl="https://web.test" />);

const find = (selector: string, text: string, parent: ParentNode = container) =>
  [...parent.querySelectorAll<HTMLElement>(selector)].find(
    (element) => element.textContent === text,
  );
const click = async (text: string, parent: ParentNode = container) => {
  await act(async () => find('button', text, parent)!.click());
  await flush();
};
const input = (name: string) =>
  container.querySelector<HTMLInputElement>(`[name="${name}"]:not([type="radio"])`)!;
const fill = async (name: string, value: string) => {
  const element = input(name);
  const prototype =
    element.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
  await act(async () => {
    // React가 입력을 알아채도록 원래 setter로 넣는다
    Object.getOwnPropertyDescriptor(prototype, 'value')!.set!.call(element, value);
    element.dispatchEvent(
      new Event(element.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }),
    );
  });
  await flush();
};
const blur = async (name: string) => {
  await act(async () => {
    input(name).dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
  });
  await flush();
};
const pickImage = async (index: number) => {
  const element = input(`instructors.${index}.imageFile`);
  const file = new File(['x'], 'a.webp', { type: 'image/webp' });
  await act(async () => {
    Object.defineProperty(element, 'files', { value: [file], configurable: true });
    element.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await flush();
};
const alerts = () =>
  [...container.querySelectorAll('[role="alert"]')].map((element) => element.textContent);

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  // jsdom에는 showModal과 미리보기 주소 함수가 없다
  HTMLDialogElement.prototype.showModal ??= vi.fn();
  URL.createObjectURL ??= () => 'blob:test';
  URL.revokeObjectURL ??= () => undefined;
});
beforeEach(() => {
  vi.clearAllMocks();
  nav.search = '';
  vi.mocked(getCohorts).mockResolvedValue([item, ended]);
  vi.mocked(getCourses).mockResolvedValue([course]);
  vi.mocked(getAdminUserOptions).mockResolvedValue([{ ...MANAGER, role: 'manager' }]);
  vi.mocked(createCohort).mockResolvedValue(detail);
  vi.mocked(updateCohort).mockResolvedValue(detail);
  vi.mocked(validateInstructorImage).mockResolvedValue(null);
  vi.mocked(requestAdminUpload).mockResolvedValue({
    uploadUrl: 'https://upload.example.com',
    key: 'temp/a.webp',
    publicUrl: 'https://cdn.example.com/temp/a.webp',
  });
  vi.mocked(uploadToPresignedUrl).mockResolvedValue(undefined);
  container = document.body.appendChild(document.createElement('div'));
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});

describe('기수 목록 (ADM-05)', () => {
  const rows = () =>
    [...container.querySelectorAll('tbody tr')].map((row) =>
      [...row.querySelectorAll('td')].map((cell) => cell.textContent),
    );

  it('정원은 합격 인원/정원, 볼 수 없는 신청 수는 "-", 생성 일자는 KST로 보여 준다', async () => {
    await renderList();
    expect(rows()[0]!.slice(0, 6)).toEqual(['FE 16기', 'FE', '18/30', '48', '2026-11-20', '모집']);
    expect(rows()[1]![3]).toBe('-');
  });

  it('종료된 기수의 수정은 super_admin만 누를 수 있다', async () => {
    await renderList();
    expect(find('a', '기수 수정')!.getAttribute('href')).toBe(`/cohorts/${item.id}/edit`);
    expect((find('button', '기수 수정') as HTMLButtonElement).disabled).toBe(true);

    await renderList(true, true);
    expect(find('button', '기수 수정')).toBeUndefined();
    expect(rows().map((row) => row[6])).toEqual(['기수 수정상세 보기', '기수 수정상세 보기']);
  });

  it('수정 권한이 없으면 "상세 보기"만 있다', async () => {
    await renderList(false);
    expect(rows().map((row) => row[6])).toEqual(['상세 보기', '상세 보기']);
  });

  it('필터는 주소의 값으로 거르고, 잘못된 값은 무시한다', async () => {
    nav.search = `courseId=없음&status=ENDED`;
    await renderList();
    expect(rows().map((row) => row[0])).toEqual(['FE 15기']);

    const [courseSelect] = container.querySelectorAll('select');
    await act(async () => {
      courseSelect!.value = COURSE_ID;
      courseSelect!.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(nav.push).toHaveBeenCalledWith(`/cohorts?status=ENDED&courseId=${COURSE_ID}`);
  });

  it('등록 뒤 안내와 "페이지 보기"를 보여 주고, 필터를 바꾸면 지운다', async () => {
    nav.search = `created=${item.id}`;
    await renderList();
    expect(container.textContent).toContain('상세 페이지가 생성되었습니다.');
    expect(find('a', '페이지 보기')!.getAttribute('href')).toBe('https://web.test/courses/fe/16');

    const statusSelect = container.querySelectorAll('select')[1]!;
    await act(async () => {
      statusSelect.value = 'ENDED';
      statusSelect.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(container.textContent).not.toContain('상세 페이지가 생성되었습니다.');
  });

  it('비공개 과정이면 "페이지 보기" 대신 안내한다', async () => {
    vi.mocked(getCourses).mockResolvedValue([{ ...course, isVisible: false }]);
    nav.search = `created=${item.id}`;
    await renderList();
    expect(container.textContent).toContain(HIDDEN_COURSE_MESSAGE);
    expect(find('a', '페이지 보기')).toBeUndefined();
  });
});

describe('기수 등록 (ADM-05)', () => {
  const fillAll = async () => {
    await fill('courseId', COURSE_ID);
    await fill('name', 'FE 18기');
    await fill('number', '18');
    await fill('capacity', '30');
    await fill('recruitStart', '2027-01-01');
    await fill('recruitEnd', '2027-01-31');
    await fill('startDate', '2027-03-02');
    await fill('endDate', '2027-08-31');
  };

  it('기본값과 KST 날짜로 바꾼 모집 기간을 보내고, 새 기수를 목록에 알린다', async () => {
    await renderForm();
    await fillAll();
    expect(container.textContent).toContain('상세 페이지 주소: /courses/fe/18 (자동)');
    await click('등록');

    expect(vi.mocked(createCohort).mock.calls[0]![0]).toEqual({
      courseId: COURSE_ID,
      name: 'FE 18기',
      number: 18,
      capacity: 30,
      recruitStartAt: '2026-12-31T15:00:00.000Z',
      recruitEndAt: '2027-01-31T14:59:59.000Z',
      startDate: '2027-03-02',
      endDate: '2027-08-31',
      status: 'RECRUITING',
      classTime: { days: ['MON', 'TUE', 'WED', 'THU', 'FRI'], start: '09:00', end: '18:00' },
      instructors: [],
      classManagerIds: [],
      adminIds: [],
      options: { portfolio: 'OFF', essay: 'OFF' },
    });
    expect(nav.push).toHaveBeenCalledWith(`/cohorts?created=${detail.id}`);
    // 화면이 바뀌기 전에 다시 눌러도 한 번만 보낸다
    await click('등록');
    expect(createCohort).toHaveBeenCalledTimes(1);
  });

  it('비워 두면 저장하지 않고 칸마다 알려 준다', async () => {
    await renderForm();
    await click('등록');
    expect(alerts()).toEqual([
      '과정을 선택해 주세요.',
      '기수명을 입력해 주세요.',
      '1 이상의 숫자로 입력해 주세요.',
      '1~999 사이의 숫자로 입력해 주세요.',
      '모집 시작일을 선택해 주세요.',
      '개강일을 선택해 주세요.',
    ]);
    expect(createCohort).not.toHaveBeenCalled();
  });

  it('종료 시간이 이르면 다른 칸이 비어 있어도 알리고, 시작 시간을 고치면 지운다', async () => {
    await renderForm();
    await fill('classEnd', '08:00');
    await blur('classEnd');
    expect(alerts()).toEqual(['종료 시간은 시작 시간보다 늦어야 합니다']);
    await fill('classStart', '07:00');
    expect(alerts()).toEqual([]);
  });

  it('개강일을 나중에 골라도 모집 마감일이 늦으면 알리고, 개강일을 늦추면 지운다', async () => {
    await renderForm();
    await fill('recruitEnd', '2027-03-02');
    await fill('startDate', '2027-03-02');
    expect(alerts()).toEqual(['모집 마감일은 개강일보다 빨라야 합니다.']);
    await fill('startDate', '2027-03-03');
    expect(alerts()).toEqual([]);
  });

  it('기수 번호 중복은 번호 칸에, 그 밖의 오류는 버튼 위에 보여 준다', async () => {
    const taken = { code: 'COHORT_NUMBER_TAKEN', message: '이미 있는 기수 번호입니다.' };
    vi.mocked(createCohort).mockRejectedValueOnce(new ApiError(409, taken));
    await renderForm();
    await fillAll();
    await click('등록');
    expect(input('number').getAttribute('aria-invalid')).toBe('true');
    expect(alerts()).toEqual([taken.message]);

    const forbidden = { code: 'FORBIDDEN', message: '권한이 없습니다.' };
    vi.mocked(createCohort).mockRejectedValueOnce(new ApiError(403, forbidden));
    await click('등록');
    expect(alerts()).toEqual([forbidden.message]);
    expect(nav.push).not.toHaveBeenCalled();
  });

  it('새 강사는 이미지가 필요하고, 올린 키를 보낸다', async () => {
    await renderForm();
    await fillAll();
    await click('+ 강사 추가');
    await fill('instructors.0.name', '홍길동');
    await click('등록');
    expect(alerts()).toEqual(['소개 이미지를 올려 주세요.']);

    await pickImage(0);
    await click('등록');
    expect(validateInstructorImage).toHaveBeenCalledWith(expect.any(File), true);
    expect(vi.mocked(createCohort).mock.calls[0]![0].instructors).toEqual([
      { name: '홍길동', imageKey: 'temp/a.webp' },
    ]);
  });

  it('새로 고른 이미지는 강사 수가 바뀔 때마다 비율을 다시 검사한다', async () => {
    vi.mocked(validateInstructorImage).mockImplementation(async (_file, isSingle) =>
      isSingle ? null : IMAGE_RATIO_MISMATCH_MESSAGE,
    );
    await renderForm();
    await click('+ 강사 추가');
    await fill('instructors.0.name', '홍길동');
    await pickImage(0);
    expect(alerts()).toEqual([]);
    await click('+ 강사 추가');
    expect(alerts()).toEqual([IMAGE_RATIO_MISMATCH_MESSAGE]);
    await act(async () =>
      [...container.querySelectorAll('button')]
        .filter((b) => b.textContent === '강사 삭제')[1]!
        .click(),
    );
    await flush();
    expect(alerts()).toEqual([]);
  });

  it('"종료"는 super_admin에게만 있고, 미리보기는 누를 수 없다', async () => {
    const options = () => [...input('status').querySelectorAll('option')].map((o) => o.textContent);
    await renderForm();
    expect(options()).toEqual(['모집', '진행']);
    expect((find('button', '상세 페이지 미리보기') as HTMLButtonElement).disabled).toBe(true);
    await renderForm(undefined, true);
    expect(options()).toEqual(['모집', '진행', '종료']);
  });
});

describe('기수 수정 (ADM-05)', () => {
  it('저장된 값을 courseId 없이 보내고, 목록에 없는 담당자도 유지한다', async () => {
    await renderForm(detail);
    expect(container.textContent).toContain('떠난매니저');
    expect((input('courseId') as unknown as HTMLSelectElement).disabled).toBe(true);
    await fill('name', 'FE 16기 (정규)');
    await click('저장');

    expect(vi.mocked(updateCohort).mock.calls[0]).toEqual([
      detail.id,
      {
        number: 16,
        name: 'FE 16기 (정규)',
        capacity: 30,
        recruitStartAt: detail.recruitStartAt,
        recruitEndAt: detail.recruitEndAt,
        startDate: detail.startDate,
        endDate: detail.endDate,
        status: 'RECRUITING',
        classTime: detail.classTime,
        instructors: detail.instructors.map(({ name, imageKey }) => ({ name, imageKey })),
        classManagerIds: [LEFT_MANAGER.id],
        adminIds: [],
        options: detail.options,
      },
    ]);
    expect(nav.push).toHaveBeenCalledWith('/cohorts');
    expect(nav.refresh).toHaveBeenCalled();
  });

  it('수업 기간·요일·시간을 바꾸면 확인하고, 취소하면 입력값이 남는다', async () => {
    await renderForm(detail);
    await fill('classEnd', '17:00');
    await click('저장');
    const dialog = document.querySelector('dialog')!;
    expect(dialog.textContent).toContain(SCHEDULE_CONFIRM);
    await click('취소', dialog);
    expect(updateCohort).not.toHaveBeenCalled();
    expect(input('classEnd').value).toBe('17:00');

    await click('저장');
    await click('저장', document.querySelector('dialog')!);
    expect(vi.mocked(updateCohort).mock.calls[0]![1].classTime.end).toBe('17:00');
  });

  it('개강일 뒤까지 모집하는 기수는 마감일을 고쳐야 저장된다', async () => {
    await renderForm({ ...detail, recruitEndAt: '2027-03-09T14:59:59.000Z' });
    expect(alerts()).toEqual([]);
    await click('저장');
    expect(alerts()).toEqual(['모집 마감일은 개강일보다 빨라야 합니다.']);
    expect(updateCohort).not.toHaveBeenCalled();
    await fill('recruitEnd', '2027-03-08');
    await click('저장');
    expect(updateCohort).toHaveBeenCalledTimes(1);
  });

  it('잠긴 모집 옵션은 바꿀 수 없고 저장된 값을 보낸다', async () => {
    await renderForm({ ...detail, optionsLockedAt: '2026-12-02T00:00:00.000Z' });
    expect(container.textContent).toContain('잠김 · 첫 신청이 들어와');
    const radios = [...container.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
    expect(radios.every((radio) => radio.disabled)).toBe(true);
    await click('저장');
    expect(vi.mocked(updateCohort).mock.calls[0]![1].options).toEqual(detail.options);
  });

  it('강사가 1명으로 줄면 남은 저장 이미지에 비율 오류를 보이고, 되돌리면 지운다', async () => {
    await renderForm(detail);
    await click('강사 삭제');
    expect(alerts()).toEqual([IMAGE_RATIO_MISMATCH_MESSAGE]);
    await click('저장');
    expect(updateCohort).not.toHaveBeenCalled();
    await click('+ 강사 추가');
    expect(alerts()).not.toContain(IMAGE_RATIO_MISMATCH_MESSAGE);
  });

  it('공개 과정은 상세 페이지를 새 탭으로 연다', async () => {
    await renderForm(detail);
    const link = find('a', '상세 페이지 미리보기')!;
    expect(link.getAttribute('href')).toBe('https://web.test/courses/fe/16');
    expect(link.getAttribute('target')).toBe('_blank');
  });

  it('비공개 과정은 미리보기를 막고 이유를 안내한다', async () => {
    vi.mocked(getCourses).mockResolvedValue([{ ...course, isVisible: false }]);
    await renderForm(detail);
    expect(find('a', '상세 페이지 미리보기')).toBeUndefined();
    expect(container.textContent).toContain(HIDDEN_COURSE_MESSAGE);
  });

  it('종료된 기수에는 다시 진행하는 방법을 안내한다', async () => {
    await renderForm({ ...detail, status: 'ENDED' }, true);
    expect(container.textContent).toContain(
      "다시 진행하려면 운영 상태를 '진행'으로 바꾸고 수료일도 오늘 이후로 바꿔 주세요.",
    );
  });
});
