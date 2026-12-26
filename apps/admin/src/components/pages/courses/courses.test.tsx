import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { ApiError } from '@/api/core';
import { createCourse, deleteCourse, getCourses, updateCourse } from '@/api/courses';
import { requestAdminUpload, uploadToPresignedUrl } from '@/api/uploads';
import { ADMIN_IMAGE_UPLOAD_MESSAGE } from '@/lib/constants';
import type { AdminCourse } from '@/lib/schema/courses';
import { validateAdminImage } from '@/lib/utils/image';

import { CourseForm } from './course-form';
import { CoursesView } from './courses-view';

const { push, refresh } = vi.hoisted(() => ({ push: vi.fn(), refresh: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push, refresh }) }));
vi.mock('@/api/courses', () => ({
  createCourse: vi.fn(),
  deleteCourse: vi.fn(),
  getCourses: vi.fn(),
  updateCourse: vi.fn(),
}));
vi.mock('@/api/uploads', () => ({ requestAdminUpload: vi.fn(), uploadToPresignedUrl: vi.fn() }));
vi.mock('@/lib/utils/image', () => ({ validateAdminImage: vi.fn(async () => null) }));

const course: AdminCourse = {
  id: '64b0000000000000000000c1',
  code: 'AI',
  name: 'AI 인공지능',
  slug: 'ai',
  templateKey: 'ai',
  summary: '',
  thumbnailUrl: 'https://cdn.example.com/cms/courses/a.webp',
  order: 0,
  isVisible: false,
  cohortCount: 0,
  createdAt: '2026-12-24T01:00:00.000Z',
};
const SLUG_CONFIRM =
  '주소를 바꾸면 기존 주소(/courses/ai/...)로 공유된 링크와 북마크는 더 이상 열리지 않습니다. 변경하시겠습니까?';

let container: HTMLDivElement;
let root: Root;

const render = (node: ReactNode) =>
  act(async () =>
    root.render(<QueryClientProvider client={new QueryClient()}>{node}</QueryClientProvider>),
  );
const dialog = () => document.querySelector('dialog')!;
const findButton = (parent: ParentNode, name: string) =>
  [...parent.querySelectorAll('button')].find((button) => button.textContent === name);
const clickButton = (parent: ParentNode, name: string) =>
  act(async () => findButton(parent, name)!.click());
const input = (name: string) => container.querySelector<HTMLInputElement>(`input[name="${name}"]`)!;
const fill = (name: string, value: string) =>
  act(async () => {
    // React가 입력을 알아채도록 원래 setter로 넣는다
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(
      input(name),
      value,
    );
    input(name).dispatchEvent(new Event('input', { bubbles: true }));
  });
const pickThumbnail = () =>
  act(async () => {
    const file = new File(['x'], 'a.webp', { type: 'image/webp' });
    Object.defineProperty(input('thumbnailFile'), 'files', { value: [file], configurable: true });
    input('thumbnailFile').dispatchEvent(new Event('change', { bubbles: true }));
  });
/** 오류 문구는 입력칸이 aria-describedby로 가리킨다 */
const errorOf = (name: string) =>
  (input(name).getAttribute('aria-describedby') ?? '')
    .split(' ')
    .map((id) => document.getElementById(id))
    .find((element) => element?.getAttribute('role') === 'alert')?.textContent;

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  // jsdom에는 showModal과 미리보기 주소 함수가 없다
  HTMLDialogElement.prototype.showModal ??= vi.fn();
  URL.createObjectURL ??= () => 'blob:test';
  URL.revokeObjectURL ??= () => undefined;
});
beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(requestAdminUpload).mockResolvedValue({
    uploadUrl: 'https://upload.example.com',
    key: 'temp/a.webp',
    publicUrl: 'https://cdn.example.com/temp/a.webp',
  });
  vi.mocked(uploadToPresignedUrl).mockResolvedValue(undefined);
  vi.mocked(createCourse).mockResolvedValue(course);
  vi.mocked(updateCourse).mockResolvedValue(course);
  vi.mocked(deleteCourse).mockResolvedValue({ ok: true });
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('CoursesView: 과정 목록 (04번, ADM-04)', () => {
  it('공개 상태를 바로 바꾸고, 삭제 버튼은 없다', async () => {
    vi.mocked(getCourses).mockResolvedValue([
      { ...course, id: 'a', isVisible: true, cohortCount: 3 },
      { ...course, id: 'b' },
    ]);
    await render(<CoursesView />);
    await vi.waitFor(() => expect(container.querySelectorAll('tbody tr')).toHaveLength(2));

    await clickButton(container, '비공개 처리');
    expect(updateCourse).toHaveBeenCalledWith('a', { isVisible: false });
    await clickButton(container, '공개로 전환');
    expect(updateCourse).toHaveBeenCalledWith('b', { isVisible: true });
    expect(findButton(container, '과정 삭제')).toBeUndefined();
    expect(container.querySelector('tbody a')?.getAttribute('href')).toBe('/courses/a/edit');
  });

  it('공개 상태를 바꾸지 못하면 서버 문구를 보여 준다', async () => {
    vi.mocked(getCourses).mockResolvedValue([course]);
    vi.mocked(updateCourse).mockRejectedValue(
      new ApiError(403, { code: 'FORBIDDEN', message: '권한이 없습니다.' }),
    );
    await render(<CoursesView />);
    await vi.waitFor(() => expect(findButton(container, '공개로 전환')).toBeDefined());
    await clickButton(container, '공개로 전환');
    await vi.waitFor(() => expect(container.textContent).toContain('권한이 없습니다.'));
  });
});

describe('CourseForm: 과정 등록 (04번, ADM-04)', () => {
  it('빈 채로 등록하면 칸마다 오류를 보여 주고 보내지 않는다', async () => {
    await render(<CourseForm />);
    await clickButton(container, '등록');
    expect(errorOf('name')).toBe('과정 이름을 입력해 주세요.');
    expect(errorOf('code')).toBe('영문 대문자 2~10자');
    expect(errorOf('slug')).toBe('영문 소문자·숫자·하이픈 2~50자');
    expect(errorOf('thumbnailFile')).toBe('썸네일 이미지를 올려 주세요.');
    expect(createCourse).not.toHaveBeenCalled();
    expect(findButton(container, '과정 삭제')).toBeUndefined();
  });

  const fillAll = async () => {
    await render(<CourseForm />);
    await fill('name', 'AI 인공지능');
    await fill('code', 'AI');
    await fill('slug', 'ai');
    await pickThumbnail();
  };

  it('썸네일을 올린 키와 비공개 기본값으로 등록하고 목록으로 간다', async () => {
    await fillAll();
    expect(container.textContent).toContain('주소 미리보기 /courses/ai');
    await clickButton(container, '등록');
    await vi.waitFor(() => expect(push).toHaveBeenCalledWith('/courses'));
    expect(vi.mocked(createCourse).mock.calls[0]![0]).toEqual({
      name: 'AI 인공지능',
      code: 'AI',
      slug: 'ai',
      summary: '',
      templateKey: 'fe',
      isVisible: false,
      thumbnailKey: 'temp/a.webp',
    });
    // 화면이 바뀌기 전에 다시 눌러도 한 번만 보낸다
    await act(async () => new Promise((resolve) => setTimeout(resolve, 20)));
    await clickButton(container, '등록');
    expect(createCourse).toHaveBeenCalledTimes(1);
  });

  it('썸네일 검사에 실패하면 문구를 보이고 썸네일 칸으로 옮기며 보내지 않는다', async () => {
    vi.mocked(validateAdminImage).mockResolvedValueOnce('검사 실패 문구');
    await fillAll();
    await clickButton(container, '등록');
    await vi.waitFor(() => expect(errorOf('thumbnailFile')).toBe('검사 실패 문구'));
    expect(document.activeElement).toBe(findButton(container, '이미지 변경'));
    expect(requestAdminUpload).not.toHaveBeenCalled();
    expect(createCourse).not.toHaveBeenCalled();
  });

  it('썸네일 업로드에 실패하면 문구를 보이고 썸네일 칸으로 옮기며 보내지 않는다', async () => {
    vi.mocked(uploadToPresignedUrl).mockRejectedValue(new Error('업로드 실패'));
    await fillAll();
    await clickButton(container, '등록');
    await vi.waitFor(() => expect(errorOf('thumbnailFile')).toBe(ADMIN_IMAGE_UPLOAD_MESSAGE));
    expect(document.activeElement).toBe(findButton(container, '이미지 변경'));
    expect(createCourse).not.toHaveBeenCalled();
  });

  it.each([
    ['SLUG_TAKEN', '이미 사용 중인 주소입니다.', 'slug'],
    ['CODE_TAKEN', '이미 사용 중인 과정 코드입니다.', 'code'],
  ])('409 %s는 해당 칸 아래에 보여 준다', async (code, message, field) => {
    vi.mocked(createCourse).mockRejectedValue(new ApiError(409, { code, message }));
    await fillAll();
    await clickButton(container, '등록');
    await vi.waitFor(() => expect(errorOf(field)).toBe(message));
    expect(push).not.toHaveBeenCalled();
  });
});

describe('CourseForm: 과정 수정 (04번, ADM-04)', () => {
  it('바꾼 값만 보내고, 썸네일은 새로 올렸을 때만 보낸다', async () => {
    await render(<CourseForm course={course} />);
    await fill('name', 'AI 과정');
    await clickButton(container, '저장');
    await vi.waitFor(() => expect(push).toHaveBeenCalledWith('/courses'));
    expect(refresh).toHaveBeenCalled();
    expect(updateCourse).toHaveBeenLastCalledWith(course.id, { name: 'AI 과정' });

    await pickThumbnail();
    await clickButton(container, '저장');
    await vi.waitFor(() => expect(updateCourse).toHaveBeenCalledTimes(2));
    expect(updateCourse).toHaveBeenLastCalledWith(course.id, {
      name: 'AI 과정',
      thumbnailKey: 'temp/a.webp',
    });
  });

  it('바꾼 값이 없으면 보내지 않고 목록으로 간다', async () => {
    await render(<CourseForm course={course} />);
    await clickButton(container, '저장');
    await vi.waitFor(() => expect(push).toHaveBeenCalledWith('/courses'));
    expect(updateCourse).not.toHaveBeenCalled();
  });

  it('주소를 바꾸면 확인하고, 취소하면 입력한 값이 남는다', async () => {
    await render(<CourseForm course={course} />);
    await fill('slug', 'ai-camp');
    expect(container.textContent).toContain('현재 주소 /courses/ai');
    await clickButton(container, '저장');
    await vi.waitFor(() => expect(dialog()?.textContent).toContain(SLUG_CONFIRM));

    await clickButton(dialog(), '취소');
    expect(dialog()).toBeNull();
    expect(input('slug').value).toBe('ai-camp');
    expect(updateCourse).not.toHaveBeenCalled();

    await clickButton(container, '저장');
    await vi.waitFor(() => expect(dialog()).not.toBeNull());
    await clickButton(dialog(), '변경');
    await vi.waitFor(() =>
      expect(updateCourse).toHaveBeenCalledWith(course.id, { slug: 'ai-camp' }),
    );
  });

  it('기수가 있으면 삭제할 수 없고 이유를 보여 준다', async () => {
    await render(<CourseForm course={{ ...course, cohortCount: 1 }} />);
    expect(findButton(container, '과정 삭제')!.disabled).toBe(true);
    expect(container.textContent).toContain(
      '기수가 있는 과정은 삭제할 수 없습니다. 비공개로 전환할 수 있습니다.',
    );
  });

  it('기수가 없으면 확인한 뒤 삭제하고 목록으로 간다', async () => {
    await render(<CourseForm course={course} />);
    await clickButton(container, '과정 삭제');
    expect(dialog().textContent).toContain(
      'AI 인공지능 과정을 삭제하시겠습니까? 되돌릴 수 없습니다.',
    );
    expect(deleteCourse).not.toHaveBeenCalled();
    await clickButton(dialog(), '삭제');
    await vi.waitFor(() => expect(push).toHaveBeenCalledWith('/courses'));
    expect(vi.mocked(deleteCourse).mock.calls[0]![0]).toBe(course.id);
  });

  it('그사이 기수가 생겨 409가 오면 서버 문구를 보여 준다', async () => {
    const message = '기수가 있는 과정은 삭제할 수 없습니다. 비공개로 전환할 수 있습니다';
    vi.mocked(deleteCourse).mockRejectedValue(
      new ApiError(409, { code: 'COURSE_HAS_COHORTS', message }),
    );
    await render(<CourseForm course={course} />);
    await clickButton(container, '과정 삭제');
    await clickButton(dialog(), '삭제');
    await vi.waitFor(() => expect(dialog().textContent).toContain(message));
    expect(push).not.toHaveBeenCalled();
  });
});
