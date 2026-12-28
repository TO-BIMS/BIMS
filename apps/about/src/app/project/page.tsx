import type { Metadata } from 'next';

import { PROJECT_GROUPS, ProjectShortcuts } from '@/components/pages/project';
import { PageHero, SectionedContent } from '@/components/ui';
import { createPageMetadata } from '@/lib/metadata';

export const generateMetadata = (): Metadata => createPageMetadata('프로젝트');

const ProjectPage = () => (
  <>
    <PageHero
      title="프로젝트 과정 소개"
      description="기획부터 기술 스택, 아키텍처, 개발 과정까지 정리했습니다."
    >
      <ProjectShortcuts />
    </PageHero>
    <SectionedContent groups={PROJECT_GROUPS} />
  </>
);

export default ProjectPage;
