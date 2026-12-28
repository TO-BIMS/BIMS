import type { Metadata } from 'next';

import { DemoLinks, GUIDE_GROUPS } from '@/components/pages/guide';
import { PageHero, SectionedContent } from '@/components/ui';
import { createPageMetadata } from '@/lib/metadata';

export const generateMetadata = (): Metadata => createPageMetadata('튜토리얼');

const GuidePage = () => (
  <>
    <PageHero title="서비스 튜토리얼" bgClassName="md:pt-96 md:pb-110">
      <DemoLinks />
    </PageHero>
    <SectionedContent groups={GUIDE_GROUPS} />
  </>
);

export default GuidePage;
