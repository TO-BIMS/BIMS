import { useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

import { cn } from '../lib/cn';
import { fieldControlClass, type FieldSize } from '../lib/field-control-class';
import { toggleInOrder } from '../lib/toggle-in-order';
import { FieldDescription } from './field-description';
import { FieldError } from './field-error';
import { FieldLabel } from './field-label';
import { Icon } from './icon';
import type { SelectOption } from './select';

// 칩이 여러 줄이 되면 늘어나도록 높이 대신 최소 높이를 쓴다
const MIN_HEIGHT_CLASS: Record<FieldSize, string> = {
  md: 'min-h-50',
  sm: 'min-h-46',
  xs: 'min-h-42',
};

export type MultiSelectFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  /** 고를 수 있는 항목(예: 담당자 id·이름) */
  options: readonly SelectOption[];
  placeholder?: string;
  description?: string;
  required?: boolean;
  disabled?: boolean;
  size?: FieldSize;
};

/**
 * 여러 항목을 목록에서 골라 칩으로 보여 주는 공용 필드(ADM-05 담당자). 값은 고른 value의 string[].
 * 최대 개수는 폼 스키마가 검증한다 (2026-12-20 PM 결정, #223)
 */
export const MultiSelectField = <T extends FieldValues>({
  control,
  name,
  label,
  options,
  placeholder,
  description,
  required,
  disabled,
  size = 'md',
}: MultiSelectFieldProps<T>) => {
  const { field, fieldState } = useController({ control, name, disabled });
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const id = useId();
  const error = fieldState.error?.message;
  const selected: string[] = field.value ?? [];
  const chips = options.filter((option) => selected.includes(option.value));
  const describedBy = [error && `${id}-error`, description && `${id}-description`]
    .filter(Boolean)
    .join(' ');

  // 목록이 열리면 키보드로 바로 고를 수 있게 목록에 포커스를 준다
  useEffect(() => {
    if (open) listRef.current?.focus();
  }, [open]);

  const toggle = (value: string) =>
    field.onChange(toggleInOrder(options, selected, value, !selected.includes(value)));

  const close = () => {
    setOpen(false);
    field.onBlur();
  };

  // 바깥을 누르거나 Tab으로 나가면 포커스가 필드 밖으로 가므로 닫는다
  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (open && !event.currentTarget.contains(event.relatedTarget)) close();
  };

  const handleListKeyDown = (event: KeyboardEvent) => {
    const option = options[activeIndex];
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActiveIndex((activeIndex + step + options.length) % options.length);
      return;
    }
    if ((event.key === 'Enter' || event.key === ' ') && option) {
      event.preventDefault();
      toggle(option.value);
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      buttonRef.current?.focus();
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <FieldLabel htmlFor={id} label={label} required={required} />
      <div className="relative" onBlur={handleBlur}>
        <div
          aria-invalid={error ? true : undefined}
          className={cn(
            fieldControlClass(size),
            'flex h-auto flex-wrap items-center gap-6 py-8',
            MIN_HEIGHT_CLASS[size],
            field.disabled && 'bg-bg-subtle',
          )}
        >
          {chips.map((chip) => (
            <span
              key={chip.value}
              className="flex h-29 items-center gap-4 rounded-[6px] bg-bg-brand pr-6 pl-10 text-14 font-bold text-text-link"
            >
              {chip.label}
              <button
                type="button"
                onClick={() => toggle(chip.value)}
                disabled={field.disabled}
                aria-label={`${chip.label} 삭제`}
                className="flex size-16 items-center justify-center text-text-secondary"
              >
                <Icon type="close-small" className="size-10" />
              </button>
            </span>
          ))}
          <button
            ref={(element) => {
              buttonRef.current = element;
              field.ref(element);
            }}
            id={id}
            type="button"
            onClick={() => (open ? close() : setOpen(true))}
            disabled={field.disabled}
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={`${id}-list`}
            aria-describedby={describedBy || undefined}
            className="flex min-w-80 flex-1 items-center gap-8 self-stretch text-left font-normal text-text-muted"
          >
            {chips.length === 0 ? placeholder : <span className="sr-only">항목 추가</span>}
            <Icon type="chevron-down" className="ml-auto size-16 shrink-0 text-text-primary" />
          </button>
        </div>
        {open && (
          <ul
            id={`${id}-list`}
            role="listbox"
            aria-multiselectable="true"
            aria-label={label}
            aria-activedescendant={`${id}-option-${activeIndex}`}
            tabIndex={-1}
            ref={listRef}
            onKeyDown={handleListKeyDown}
            className="absolute top-full right-0 left-0 z-10 mt-4 max-h-240 overflow-y-auto rounded-[10px] border-1 border-border-default bg-bg-surface py-4 shadow-md focus:outline-none"
          >
            {options.map((option, index) => (
              <li
                key={option.value}
                id={`${id}-option-${index}`}
                role="option"
                aria-selected={selected.includes(option.value)}
                onClick={() => toggle(option.value)}
                onMouseEnter={() => setActiveIndex(index)}
                className={cn(
                  'flex h-40 cursor-pointer items-center justify-between px-16 text-15 text-text-primary aria-selected:font-bold',
                  index === activeIndex && 'bg-bg-subtle',
                )}
              >
                {option.label}
                {selected.includes(option.value) && (
                  <Icon type="check" className="size-16 text-action-primary" />
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
      <FieldError id={`${id}-error`} message={error} />
      <FieldDescription id={`${id}-description`} text={description} />
    </div>
  );
};
