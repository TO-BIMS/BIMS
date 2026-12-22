import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import type { AdminCmsPostDetail } from '@/lib/schema/cms';

import { CmsPostStatusLine } from './cms-post-status-line';

const POST: AdminCmsPostDetail = {
  id: 'post-1',
  type: 'NEWS',
  title: '12월 설명회 안내',
  status: 'DRAFT',
  thumbnailUrl: null,
  publishedAt: null,
  updatedAt: '2026-12-11T01:00:00.000Z',
  author: { id: 'admin-1', name: '이수진' },
  cohortBadge: null,
  contentHtml: '<p>본문</p>',
  imageKeys: [],
  thumbnailKey: null,
  cohortId: null,
  hiddenAt: null,
  isNew: true,
};

let container: HTMLDivElement;
let root: Root;

const renderLine = (post: AdminCmsPostDetail) => {
  act(() => root.render(<CmsPostStatusLine post={post} />));
  return container.textContent;
};

beforeEach(() => {
  container = document.createElement('div');
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
});

describe('CmsPostStatusLine', () => {
  it('임시저장 글은 마지막 저장 시각(KST)을 보여 준다', () => {
    expect(renderLine(POST)).toContain('마지막 저장 2026.12.11 10:00');
  });

  it('게시된 글은 게시 시각을 보여 준다', () => {
    const text = renderLine({
      ...POST,
      status: 'PUBLISHED',
      publishedAt: '2026-12-12T03:30:00.000Z',
    });
    expect(text).toContain('게시 2026.12.12 12:30');
  });

  it('비공개 글은 비공개 처리 날짜를 보여 준다', () => {
    const text = renderLine({ ...POST, status: 'HIDDEN', hiddenAt: '2026-12-13T16:00:00.000Z' });
    expect(text).toContain('비공개 처리 2026.12.14');
  });

  it('비공개 처리 기록이 없으면 날짜 없이 상태만 보여 준다', () => {
    const text = renderLine({ ...POST, status: 'HIDDEN', hiddenAt: null });
    expect(text).not.toContain('비공개 처리');
    expect(text).toContain('비공개');
  });
});
