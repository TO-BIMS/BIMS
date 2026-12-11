import { z } from 'zod';

import { ENTRY_RESULTS } from '../../constants/enums';

/** 08번 `EntryResult`. 타입은 `@repo/db/constants`의 `EntryResult` */
export const entryResultSchema = z.enum(ENTRY_RESULTS);
