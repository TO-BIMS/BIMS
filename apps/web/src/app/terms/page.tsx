import type { Metadata } from 'next';

import { LegalPage } from '@/components/pages/legal';
import { getConsentDocument } from '@/content/legal';
import { createPageMetadata } from '@/lib/metadata';

export const generateMetadata = (): Metadata =>
  createPageMetadata({ title: getConsentDocument('TERMS').title, isIndexable: true });

const TermsPage = () => <LegalPage document={getConsentDocument('TERMS')} />;

export default TermsPage;
