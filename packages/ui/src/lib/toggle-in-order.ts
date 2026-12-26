import type { SelectOption } from '../components/select';

/** 고른 순서가 아니라 선택지 순서로 값 목록을 만든다(요일이 월~일 순서로 남게) */
export const toggleInOrder = (
  options: readonly SelectOption[],
  selected: readonly string[],
  value: string,
  checked: boolean,
) =>
  options
    .map((option) => option.value)
    .filter((optionValue) => (optionValue === value ? checked : selected.includes(optionValue)));
