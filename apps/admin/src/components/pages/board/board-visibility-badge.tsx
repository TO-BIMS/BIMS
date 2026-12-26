import { Badge } from '@repo/ui';

import { BOARD_VISIBILITY_LABELS } from '@/lib/constants';

const VISIBILITY_TONES = { VISIBLE: 'success', HIDDEN: 'neutral' } as const;

export const BoardVisibilityBadge = ({
  hiddenAt,
  size = 'md',
}: {
  hiddenAt: string | null;
  size?: 'sm' | 'md' | 'table';
}) => {
  const visibility = hiddenAt ? 'HIDDEN' : 'VISIBLE';

  return (
    <Badge tone={VISIBILITY_TONES[visibility]} size={size}>
      {BOARD_VISIBILITY_LABELS[visibility]}
    </Badge>
  );
};
