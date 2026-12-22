import type { CmsPostArticleProps } from '@repo/ui';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { CMS_PREVIEW_STORAGE_KEY } from '@/lib/constants';

import { CmsPostPreview } from './cms-post-preview';

const PREVIEW: CmsPostArticleProps = {
  type: 'NEWS',
  title: '12월 설명회 안내',
  contentHtml: '<p>본문입니다</p>',
  thumbnailUrl: null,
  publishedAt: '2026-12-11T16:00:00.000Z',
  cohortBadge: null,
  isNew: false,
};

let container: HTMLDivElement;
let root: Root;

const renderPreview = (preview?: CmsPostArticleProps) => {
  if (preview) sessionStorage.setItem(CMS_PREVIEW_STORAGE_KEY, JSON.stringify(preview));
  act(() => root.render(<CmsPostPreview />));
};

beforeEach(() => {
  container = document.createElement('div');
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  sessionStorage.clear();
});

describe('CmsPostPreview', () => {
  it('넘겨받은 글을 안내 줄과 함께 보여 준다', () => {
    renderPreview(PREVIEW);

    expect(container.textContent).toContain('미리보기 · 아직 게시된 화면이 아닙니다.');
    expect(container.querySelector('h1')?.textContent).toBe('12월 설명회 안내');
    expect(container.textContent).toContain('본문입니다');
    expect(container.textContent).toContain('2026.12.12');
  });

  it('본문의 위험한 HTML은 지우고 그린다', () => {
    renderPreview({
      ...PREVIEW,
      contentHtml: '<p>안전</p><script>alert(1)</script><img src="x" onerror="alert(1)">',
    });

    expect(container.textContent).toContain('안전');
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('[onerror]')).toBeNull();
  });

  it('넘겨받은 글이 없으면 안내 문구만 보여 준다', () => {
    renderPreview();

    expect(container.textContent).toBe(
      '미리볼 내용이 없습니다. 편집 화면에서 미리보기를 눌러 주세요.',
    );
  });
});
