import { cn } from '@repo/ui';

type RoundTabsProps = {
  rounds: { id: string; round: number }[];
  currentId: string;
  onChange: (id: string) => void;
};

/** 차수 고르기. 주소가 아니라 화면 안에서만 기억해서 FilterTabs 대신 버튼으로 둔다 */
export const RoundTabs = ({ rounds, currentId, onChange }: RoundTabsProps) => (
  <div role="group" aria-label="차수" className="flex flex-wrap gap-8">
    {rounds.map(({ id, round }) => (
      <button
        key={id}
        type="button"
        aria-pressed={id === currentId}
        onClick={() => onChange(id)}
        className={cn(
          'h-36 rounded-full border-1 px-16 text-14 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-brand',
          id === currentId
            ? 'border-action-dark bg-action-dark text-text-inverse'
            : 'border-border-default bg-bg-surface text-text-body hover:bg-bg-subtle',
        )}
      >
        {round}차
      </button>
    ))}
  </div>
);
