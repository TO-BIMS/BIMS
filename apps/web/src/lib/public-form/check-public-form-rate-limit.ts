import 'server-only';

import { getClientIp } from '@repo/utils';

import type { PublicForm } from '@/lib/constants';

import { checkRateLimit } from './check-rate-limit';

/** 공개 POST 횟수 제한 (00번 "공개 POST 보호"): IP당 10분 5회, 폼마다 따로 센다 */
export const checkPublicFormRateLimit = (headers: Headers, form: PublicForm) =>
  checkRateLimit(`${form}:${getClientIp(headers)}`);
