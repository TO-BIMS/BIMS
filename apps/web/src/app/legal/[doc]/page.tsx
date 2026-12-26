import type { ConsentKind } from '@repo/db/constants';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { LegalPage } from '@/components/pages/legal';
import { getConsentDocument } from '@/content/legal';
import { createPageMetadata } from '@/lib/metadata';

// AGE_14는 체크박스 문구로 끝나 전문 페이지가 없다 (16번).
// 객체로 두면 /legal/constructor 같은 주소가 내장 속성에 걸려 Map을 쓴다
const DOC_KINDS = new Map<string, ConsentKind>([
  ['signup-privacy', 'PRIVACY'],
  ['application', 'APPLICATION'],
  ['link', 'LINK'],
  ['inquiry', 'INQUIRY'],
]);

export const generateMetadata = async ({
  params,
}: PageProps<'/legal/[doc]'>): Promise<Metadata> => {
  const kind = DOC_KINDS.get((await params).doc);
  return createPageMetadata({
    title: kind && getConsentDocument(kind).title,
    isIndexable: Boolean(kind),
  });
};

const LegalDocPage = async ({ params }: PageProps<'/legal/[doc]'>) => {
  const kind = DOC_KINDS.get((await params).doc);
  if (!kind) notFound();

  return <LegalPage document={getConsentDocument(kind)} />;
};

export default LegalDocPage;
