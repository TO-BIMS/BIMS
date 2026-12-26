import { cn, Icon } from '@repo/ui';

type CheckListProps = {
  items: string[];
  className?: string;
  iconClassName: string;
};

/** 체크 표시가 붙은 목록. 커리큘럼(밝은 바탕)과 프로젝트 결과물(어두운 바탕)이 같이 쓴다 */
export const CheckList = ({ items, className, iconClassName }: CheckListProps) => (
  <ul className={cn('grid gap-6 text-14 leading-[21px]', className)}>
    {items.map((item) => (
      <li key={item} className="flex gap-8 break-keep">
        <Icon type="check" className={cn('mt-2 size-16 shrink-0', iconClassName)} />
        {item}
      </li>
    ))}
  </ul>
);
