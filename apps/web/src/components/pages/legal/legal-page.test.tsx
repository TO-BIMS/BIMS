import { CONSENT_KINDS, LEGAL_VERSIONS } from '@repo/db/constants';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import LegalDocPage from '@/app/legal/[doc]/page';
import PrivacyPage from '@/app/privacy/page';
import TermsPage from '@/app/terms/page';
import { COMMON_NOTICE, getConsentDocument, getPrivacyPolicy } from '@/content/legal';
import { PRIVACY_POLICY_VERSION } from '@/lib/constants';
import type { LegalDocument } from '@/types/legal';

vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NOT_FOUND');
  },
}));

const openDoc = (doc: string) =>
  LegalDocPage({ params: Promise.resolve({ doc }), searchParams: Promise.resolve({}) });

const render = (page: ReactElement) => {
  const container = document.createElement('div');
  container.innerHTML = renderToStaticMarkup(page);
  return container;
};

const getBodyTexts = ({ sections }: LegalDocument) =>
  sections.flatMap(({ heading, table, paragraphs = [], items = [] }) => [
    ...(heading ? [heading] : []),
    ...(table ? [...table.head, ...table.rows.flat()] : []),
    ...paragraphs,
    ...items,
  ]);

describe('약관 전문 페이지', () => {
  it.each([
    ['/terms', () => TermsPage(), getConsentDocument('TERMS')],
    ['/privacy', () => PrivacyPage(), getPrivacyPolicy()],
    ['/legal/signup-privacy', () => openDoc('signup-privacy'), getConsentDocument('PRIVACY')],
    ['/legal/application', () => openDoc('application'), getConsentDocument('APPLICATION')],
    ['/legal/link', () => openDoc('link'), getConsentDocument('LINK')],
    ['/legal/inquiry', () => openDoc('inquiry'), getConsentDocument('INQUIRY')],
  ])('%s: 제목 → 버전·시행일 → 요약 → 안내 → 본문 순서로 보인다', async (_path, open, legal) => {
    const container = render(await open());

    expect(container.querySelector('h1')?.textContent).toBe(legal.title);
    const text = container.textContent ?? '';
    let position = 0;
    for (const expected of [
      legal.title,
      '버전 1.0 · 2026년 12월 15일 시행',
      ...legal.summary,
      '프로젝트 안내',
      ...COMMON_NOTICE,
      ...getBodyTexts(legal),
    ]) {
      const found = text.indexOf(expected, position);
      expect(found, expected).toBeGreaterThanOrEqual(position);
      position = found + expected.length;
    }

    const links = [...container.querySelectorAll('a')].map((link) => link.getAttribute('href'));
    expect(links).toEqual(['mailto:john_lee0607@naver.com']);
  });

  it.each(['age-14', 'terms', 'unknown', 'constructor'])('/legal/%s는 404', async (doc) => {
    await expect(openDoc(doc)).rejects.toThrow('NOT_FOUND');
  });
});

describe('약관 데이터', () => {
  it.each(CONSENT_KINDS)('%s의 현재 버전 데이터가 있다', (kind) => {
    expect(getConsentDocument(kind).version).toBe(LEGAL_VERSIONS[kind]);
  });

  it('개인정보처리방침의 현재 버전 데이터가 있다', () => {
    expect(getPrivacyPolicy().version).toBe(PRIVACY_POLICY_VERSION);
  });
});
