import { z } from 'zod';

import { NAME_MAX_LENGTH, NAME_MIN_LENGTH } from '../../constants/limits';

const NAME_LENGTH_MESSAGE = '이름은 2~20자로 입력해 주세요.';

/** 00번 `personNameInput`: trim, 2~20자 — 수강신청·문의·수강생 이름 */
export const personNameInput = z
  .string()
  .trim()
  .min(1, '이름을 입력해 주세요.')
  .min(NAME_MIN_LENGTH, NAME_LENGTH_MESSAGE)
  .max(NAME_MAX_LENGTH, NAME_LENGTH_MESSAGE);
