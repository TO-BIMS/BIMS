import type { Metadata } from 'next';

import { LegalPage } from '@/components/pages/legal';
import { getPrivacyPolicy } from '@/content/legal';
import { createPageMetadata } from '@/lib/metadata';

export const generateMetadata = (): Metadata =>
  createPageMetadata({ title: getPrivacyPolicy().title, isIndexable: true });

const PrivacyPage = () => <LegalPage document={getPrivacyPolicy()} />;

export default PrivacyPage;
