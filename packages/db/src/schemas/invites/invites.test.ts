import { describe, expect, it } from 'vitest';

import { inviteStateSchema } from './invite-state-schema';

describe('06번 InviteState', () => {
  it('값이 명세와 같다', () => {
    expect(inviteStateSchema.options).toEqual(['VALID', 'EXPIRED', 'USED', 'REVOKED']);
  });
});
