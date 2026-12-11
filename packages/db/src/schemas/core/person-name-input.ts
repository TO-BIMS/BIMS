import { z } from 'zod';

import { NAME_MAX_LENGTH, NAME_MIN_LENGTH } from '../../constants/limits';

/** 00번 `personNameInput`: trim, 2~20자 — 수강신청·문의·수강생 이름 */
export const personNameInput = z.string().trim().min(NAME_MIN_LENGTH).max(NAME_MAX_LENGTH);
