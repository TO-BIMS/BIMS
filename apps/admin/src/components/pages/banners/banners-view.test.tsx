import { BANNER_MAX } from '@repo/db/constants';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { createBanner, deleteBanner, getBanners, updateBanner } from '@/api/banners';
import type { AdminBanner } from '@/lib/schema/banners';

import { BannerAddButton } from './banner-add-button';
import { BannerForm } from './banner-form';
import { BannersView } from './banners-view';

vi.mock('@/api/banners', () => ({
  createBanner: vi.fn(),
  deleteBanner: vi.fn(),
  getBanners: vi.fn(),
  saveBannerOrder: vi.fn(),
  updateBanner: vi.fn(),
}));

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

const BANNER: AdminBanner = {
  id: 'banner-1',
  imageKey: 'cms/banner-1.webp',
  imageUrl: 'https://example.com/cms/banner-1.webp',
  mobileImageKey: 'cms/banner-1-mobile.webp',
  mobileImageUrl: 'https://example.com/cms/banner-1-mobile.webp',
  textColor: 'LIGHT',
  alt: '코딩하는 수강생들',
  subtitle: 'FE 17기 모집 중',
  title: '프론트엔드 개발자로 성장하세요',
  description: '팀 프로젝트까지 함께 배웁니다.',
  linkUrl: null,
  order: 0,
  isActive: true,
  createdAt: '2026-12-22T01:00:00.000Z',
};

let container: HTMLDivElement;
let root: Root;

/** 등록·수정 폼을 그린다 */
const renderForm = (banner?: AdminBanner) =>
  act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <BannerForm banner={banner} />
      </QueryClientProvider>,
    ),
  );

/** 서버가 banners를 돌려준다고 정하고 화면을 그린다 */
const renderView = async (banners: AdminBanner[]) => {
  vi.mocked(getBanners).mockResolvedValue(banners);
  await act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <BannerAddButton />
        <BannersView />
      </QueryClientProvider>,
    ),
  );
  await vi.waitFor(() => expect(container.textContent).not.toContain('불러오는 중'));
};

const clickButton = (parent: ParentNode, name: string) =>
  act(async () =>
    [...parent.querySelectorAll('button')].find(({ textContent }) => textContent === name)?.click(),
  );

const typeText = (input: HTMLInputElement | HTMLTextAreaElement, text: string) =>
  act(async () => {
    // React가 입력을 알아차리게 input·textarea 원래의 value setter로 넣는다
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), 'value')!.set!.call(input, text);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  // jsdom에는 showModal이 없다
  HTMLDialogElement.prototype.showModal = vi.fn();
});
beforeEach(() => {
  vi.clearAllMocks();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('BannersView (09번, ADM-13)', () => {
  it('배너가 없으면 빈 목록 문구를 보인다', async () => {
    await renderView([]);
    expect(container.textContent).toContain('등록된 배너가 없습니다.');
  });

  it('활성 상태를 태그로 보인다', async () => {
    await renderView([BANNER, { ...BANNER, id: 'banner-2', isActive: false }]);
    const [active, inactive] = container.querySelectorAll('li');
    expect(active?.textContent).not.toContain('비활성');
    expect(active?.textContent).toContain('활성');
    expect(inactive?.textContent).toContain('비활성');
  });

  it('확인창에서 삭제해야 그 배너를 지운다', async () => {
    vi.mocked(deleteBanner).mockResolvedValue({ ok: true });
    await renderView([BANNER]);
    await clickButton(container, '삭제');
    // Enter로 바로 지워지지 않게 첫 초점은 취소에 둔다
    expect(document.querySelector('dialog [autofocus]')?.textContent).toBe('취소');
    expect(deleteBanner).not.toHaveBeenCalled();
    await clickButton(document.querySelector('dialog')!, '삭제');
    expect(deleteBanner).toHaveBeenCalledWith('banner-1');
  });

  const makeBanners = (count: number) =>
    Array.from({ length: count }, (_, index) => ({ ...BANNER, id: `banner-${index}` }));
  const addButton = () =>
    [...container.querySelectorAll('a, button')].find(
      ({ textContent }) => textContent === '배너 추가',
    );

  it('8장이면 추가 버튼을 잠그고 안내를 보인다', async () => {
    await renderView(makeBanners(BANNER_MAX));
    expect(addButton()?.hasAttribute('disabled')).toBe(true);
    expect(container.textContent).toContain('배너는 최대 8장까지 등록할 수 있습니다');
  });

  it('8장보다 적으면 추가할 수 있다', async () => {
    await renderView(makeBanners(BANNER_MAX - 1));
    expect(addButton()?.getAttribute('href')).toBe('/cms/banners/new');
  });
});

describe('BannerForm (09번, ADM-13)', () => {
  it('이미지를 바꾸지 않고 수정하면 저장된 이미지와 빈 링크를 보내고 목록으로 간다', async () => {
    vi.mocked(updateBanner).mockResolvedValue(BANNER);
    await renderForm(BANNER);
    await clickButton(container, '저장');
    await vi.waitFor(() => expect(push).toHaveBeenCalledWith('/cms/banners'));
    expect(updateBanner).toHaveBeenCalledWith('banner-1', {
      imageKey: BANNER.imageKey,
      mobileImageKey: BANNER.mobileImageKey,
      textColor: 'LIGHT',
      alt: BANNER.alt,
      subtitle: BANNER.subtitle,
      title: BANNER.title,
      description: BANNER.description,
      linkUrl: null,
      isActive: true,
    });
  });

  it('수정 화면에서 비활성을 고르면 비활성으로 저장한다', async () => {
    vi.mocked(updateBanner).mockResolvedValue({ ...BANNER, isActive: false });
    await renderForm(BANNER);
    await act(async () =>
      container.querySelector<HTMLInputElement>('input[value="inactive"]')?.click(),
    );
    await clickButton(container, '저장');
    await vi.waitFor(() =>
      expect(updateBanner).toHaveBeenCalledWith(
        'banner-1',
        expect.objectContaining({ isActive: false }),
      ),
    );
  });

  it('비운 채 등록하면 이미지와 글자 오류를 함께 보이고 저장하지 않는다', async () => {
    await renderForm();
    await clickButton(container, '저장');
    for (const message of [
      'PC 배경 이미지를 올려 주세요.',
      '모바일 배경 이미지를 올려 주세요.',
      '대체 텍스트를 입력해 주세요.',
      '제목을 입력해 주세요.',
    ]) {
      expect(container.textContent).toContain(message);
    }
    expect(createBanner).not.toHaveBeenCalled();
  });

  it('모바일 이미지가 없는 옛 배너는 모바일 이미지를 올려야 저장된다', async () => {
    await renderForm({ ...BANNER, mobileImageKey: null, mobileImageUrl: null });
    await clickButton(container, '저장');
    expect(container.textContent).toContain('모바일 배경 이미지를 올려 주세요.');
    expect(updateBanner).not.toHaveBeenCalled();
    // 저장 버튼이 맨 아래라 이미지 칸으로 옮겨야 오류가 보인다
    expect(document.activeElement?.textContent).toBe('이미지 선택');
  });

  it('새 내용이 오면 고치지 않은 칸만 바뀌고 입력하던 칸은 그대로다', async () => {
    const client = new QueryClient();
    const render = (banner: AdminBanner) =>
      act(async () =>
        root.render(
          <QueryClientProvider client={client}>
            <BannerForm banner={banner} />
          </QueryClientProvider>,
        ),
      );
    const subtitle = () => container.querySelector<HTMLInputElement>('input[name="subtitle"]')!;
    const title = () => container.querySelector<HTMLTextAreaElement>('textarea[name="title"]')!;
    await render(BANNER);
    await typeText(subtitle(), '입력하던 소제목');
    await render({ ...BANNER, subtitle: '다른 소제목', title: '다른 관리자가 바꾼 제목' });
    expect(title().value).toBe('다른 관리자가 바꾼 제목');
    expect(subtitle().value).toBe('입력하던 소제목');
  });

  it('문구와 글자 색을 바꾸면 PC·모바일 미리보기에 바로 보인다', async () => {
    await renderForm(BANNER);
    const previews = () => [...container.querySelectorAll('div[aria-hidden="true"]')];
    expect(previews()).toHaveLength(2);
    const title = container.querySelector<HTMLTextAreaElement>('textarea[name="title"]')!;
    await typeText(title, '새\n제목');
    await act(async () =>
      container.querySelector<HTMLInputElement>('input[value="DARK"]')?.click(),
    );
    for (const preview of previews()) {
      expect(preview.textContent).toContain('새\n제목');
      expect(preview.querySelector('.text-text-inverse')).toBeNull();
    }
  });
});
