import { z } from 'zod';

import { COURSE_TEMPLATE_KEYS } from '../../constants/enums';

/** 04번 `TemplateKey`. 타입은 `@repo/db/constants`의 `CourseTemplateKey` */
export const templateKeySchema = z.enum(COURSE_TEMPLATE_KEYS);
