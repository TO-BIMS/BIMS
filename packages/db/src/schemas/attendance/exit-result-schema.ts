import { z } from 'zod';

import { EXIT_RESULTS } from '../../constants/enums';

/** 08번 `ExitResult`. 타입은 `@repo/db/constants`의 `ExitResult` */
export const exitResultSchema = z.enum(EXIT_RESULTS);
