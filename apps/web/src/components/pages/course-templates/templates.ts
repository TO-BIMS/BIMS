import type { CourseTemplateKey } from '@repo/db/constants';
import type { ComponentType } from 'react';

import type { CohortPage } from '@/lib/schema/courses';

import { AiTemplate } from './ai-template';
import { BeTemplate } from './be-template';
import { FeTemplate } from './fe-template';

/** course.templateKey로 고르는 과정별 템플릿 (04번) */
export const templates: Record<CourseTemplateKey, ComponentType<CohortPage>> = {
  fe: FeTemplate,
  be: BeTemplate,
  ai: AiTemplate,
};
