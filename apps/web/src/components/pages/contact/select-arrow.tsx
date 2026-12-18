// 브라우저 기본 화살표를 숨긴(appearance-none) 선택 상자 위에 겹쳐 그리는 아이콘
export const SelectArrow = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    className="pointer-events-none absolute top-1/2 right-12 size-16 -translate-y-1/2 text-text-secondary"
  >
    <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);
