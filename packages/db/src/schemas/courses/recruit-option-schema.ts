import { z } from 'zod';

import { RECRUIT_OPTIONS } from '../../constants/enums';

/** 04번 `RecruitOption`. 타입은 `@repo/db/constants`의 `RecruitOption` */
export const recruitOptionSchema = z.enum(RECRUIT_OPTIONS);
