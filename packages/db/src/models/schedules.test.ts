// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { Schedule } from './schedules';

describe('schedules 모델', () => {
  it('title은 LEAVE가 아닐 때만 필수다 (01번)', () => {
    const time = { startAt: new Date(), endAt: new Date() };
    expect(new Schedule({ ...time, type: 'LEAVE' }).validateSync()).toBeUndefined();
    expect(new Schedule({ ...time, type: 'SPECIAL' }).validateSync()?.errors.title).toBeDefined();
  });
});
