import { Badge } from '@repo/ui';

import { BOARD_VISIBILITY_LABELS } from '@/lib/constants';

const VISIBILITY_TONES = { VISIBLE: 'success', HIDDEN: 'neutral' } as const;

export const BoardVisibilityBadge = ({ hiddenAt }: { hiddenAt: string | null }) => {
  const visibility = hiddenAt ? 'HIDDEN' : 'VISIBLE';

  return (
    <Badge tone={VISIBILITY_TONES[visibility]} size="md">
      {BOARD_VISIBILITY_LABELS[visibility]}
    </Badge>
  );
};
