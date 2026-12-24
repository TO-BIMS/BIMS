import { Badge, type BadgeProps } from '@repo/ui';

const COURSE_TONES = new Map<string, BadgeProps['tone']>([
  ['FE', 'fe'],
  ['BE', 'be'],
  ['AI', 'ai'],
]);

type CohortChipProps = { courseCode: string; label: string; size?: BadgeProps['size'] };

export const CohortChip = ({ courseCode, label, size }: CohortChipProps) => (
  <Badge tone={COURSE_TONES.get(courseCode)} size={size}>
    {label}
  </Badge>
);
