import { useEffect, useRef, useState } from 'react';

const VISIBLE_MS = 4000;

/** 오류 토스트 문구. 4초 뒤 사라진다 (19번). 화면에는 ErrorToast로 그린다 */
export const useErrorToast = () => {
  const [message, setMessage] = useState<string | null>(null);
  const timerRef = useRef<number>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const showError = (next: string) => {
    window.clearTimeout(timerRef.current);
    setMessage(next);
    timerRef.current = window.setTimeout(() => setMessage(null), VISIBLE_MS);
  };

  return { message, showError };
};
