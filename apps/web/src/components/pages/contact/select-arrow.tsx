import { Icon } from '@repo/ui';

// 브라우저 기본 화살표를 숨긴(appearance-none) 선택 상자 위에 겹쳐 그리는 아이콘
export const SelectArrow = () => (
  <Icon
    type="chevron-down"
    className="pointer-events-none absolute top-1/2 right-12 size-16 -translate-y-1/2 text-text-secondary"
  />
);
