'use client';

import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { useForm, type DefaultValues, type FieldValues, type UseFormProps } from 'react-hook-form';

import { Button } from '../button';

/** 대상(id)마다 사용자가 바꾼 칸만 담는다 */
export type FormDrafts = Record<string, FieldValues>;
export type FormDraftState = [FormDrafts, Dispatch<SetStateAction<FormDrafts>>];

type UseDraftFormProps<T extends FieldValues> = Omit<UseFormProps<T>, 'defaultValues'> & {
  /** 모달을 여는 부모의 `useState<FormDrafts>({})`를 그대로 넘긴다. 부모가 사라지면 함께 사라진다 */
  drafts: FormDraftState;
  /** 대상 구분. 다른 대상에게 내용이 보이지 않게 한다 */
  draftKey: string;
  /** 서버 값(등록은 기본값) */
  defaultValues: DefaultValues<T>;
};

/** 처음 값과 달라진 칸만 고른다. 비활성 칸은 값이 undefined라 뺀다 */
const pickChanges = (values: FieldValues, base: FieldValues) =>
  Object.fromEntries(
    Object.entries(values).filter(
      ([name, value]) =>
        value !== undefined && JSON.stringify(value) !== JSON.stringify(base[name]),
    ),
  );

/**
 * 닫았다 다시 열어도 작성하던 내용이 남는 모달 폼. useModal 내용 안에서 useForm 대신 쓴다.
 * 비밀번호가 있는 폼에는 쓰지 않는다.
 *
 * 부모: const drafts = useState<FormDrafts>({});
 * 모달: const { control, handleSubmit, draftNotice, discardDraft } = useDraftForm({ drafts, draftKey: id, ... });
 */
export const useDraftForm = <T extends FieldValues>({
  drafts: [drafts, setDrafts],
  draftKey,
  defaultValues,
  ...options
}: UseDraftFormProps<T>) => {
  // 열려 있는 동안 서버 값이 바뀌어도 "바꾼 칸"의 기준은 열었을 때의 값이다
  const [base] = useState(defaultValues);
  const [restored] = useState(() => pickChanges(drafts[draftKey] ?? {}, base));
  const [isRestored, setIsRestored] = useState(Object.keys(restored).length > 0);
  const isDiscarded = useRef(false);
  const form = useForm<T>({ ...options, defaultValues: { ...base, ...restored } });
  const { getValues, reset } = form;

  // 취소·Esc·바깥 클릭 모두 모달 내용을 없애므로 그때 한 번 기억한다
  useEffect(
    () => () => {
      const changes = isDiscarded.current ? {} : pickChanges(getValues(), base);
      setDrafts((previous) => ({ ...previous, [draftKey]: changes }));
    },
    [base, draftKey, getValues, setDrafts],
  );

  /** 저장·신고·삭제에 성공하면 부른다. 닫을 때 기억하지 않는다 */
  const discardDraft = () => {
    isDiscarded.current = true;
  };

  const startOver = () => {
    reset(base);
    setIsRestored(false);
  };

  const draftNotice = isRestored && (
    <div className="flex flex-wrap items-center justify-between gap-x-12 gap-y-8 rounded-md border-1 border-border-brand-subtle bg-status-info-bg px-18 py-10 text-14 leading-[22px] text-text-link">
      <p
        // 모달이 열릴 때 첫 버튼("처음부터 다시 작성")에 초점이 가면 Enter로 바로 지워지므로 문구에 둔다
        ref={(element) => element?.setAttribute('autofocus', '')}
        tabIndex={-1}
        className="font-bold outline-none"
      >
        작성하던 내용을 불러왔습니다.
      </p>
      <Button variant="outline" size="sm" onClick={startOver}>
        처음부터 다시 작성
      </Button>
    </div>
  );

  return { ...form, draftNotice, discardDraft };
};
