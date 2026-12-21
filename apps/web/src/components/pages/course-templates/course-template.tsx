import type { CohortPage } from '@/lib/schema/courses';

import { TemplateApply } from './template-apply';
import { TemplateCurriculum, type CurriculumStep } from './template-curriculum';
import { TemplateFaq, type Faq } from './template-faq';
import { TemplateFeatures, type Feature } from './template-features';
import { TemplateHero, type HeroContent } from './template-hero';
import { TemplateInstructors } from './template-instructors';
import { TemplateInterviews } from './template-interviews';
import { TemplateProjects, type Project } from './template-projects';
import { TemplateSummary } from './template-summary';

/** 과정마다 다른 고정 문구 */
export type TemplateContent = {
  hero: HeroContent;
  features: Feature[];
  curriculum: CurriculumStep[];
  projects: Project[];
  faqs: Faq[];
};

type CourseTemplateProps = { cohort: CohortPage; content: TemplateContent };

/** FE·BE·AI 템플릿이 같이 쓰는 구역 순서 (04번, 2026-12-21 PM 결정) */
export const CourseTemplate = ({ cohort, content }: CourseTemplateProps) => (
  <>
    <TemplateHero cohort={cohort} content={content.hero} />
    <div className="bg-bg-sidebar px-16 py-60 md:px-20 md:py-80">
      <div className="mx-auto flex max-w-568 flex-col gap-60 md:max-w-1200 md:gap-100">
        <TemplateSummary cohort={cohort} />
        <TemplateFeatures features={content.features} />
        <TemplateCurriculum steps={content.curriculum} classTime={cohort.classTime} />
        <TemplateProjects projects={content.projects} />
        <TemplateInstructors instructors={cohort.instructors} />
        <TemplateInterviews interviews={cohort.interviews} />
        <TemplateFaq faqs={content.faqs} />
      </div>
    </div>
    <TemplateApply cohort={cohort} />
  </>
);
