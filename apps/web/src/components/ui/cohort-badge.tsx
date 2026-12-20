import { Badge } from '@repo/ui';

const TRACK_TONES = [
  { prefix: 'FE', tone: 'fe' },
  { prefix: 'BE', tone: 'be' },
  { prefix: 'AI', tone: 'ai' },
] as const;

/** 기수 뱃지 ('FE 16'). 커뮤니티 작성자(10번)와 인터뷰(09번)가 같이 쓴다. 색은 과정 code로 고른다 */
export const CohortBadge = ({ badge }: { badge: string }) => {
  const normalized = badge.trim().toUpperCase();
  const track = TRACK_TONES.find(({ prefix }) => normalized.startsWith(prefix));

  return <Badge tone={track?.tone ?? 'neutral'}>{badge}</Badge>;
};
