import { useEffect, useState } from 'react';

/** 요청 제한(429) 뒤 남은 초를 1분마다 줄인다 (FE 가이드 3.4.1) */
export const useRetryAfter = () => {
  const [remainingSec, setRemainingSec] = useState(0);

  useEffect(() => {
    if (remainingSec <= 0) return;
    const waitSec = Math.min(remainingSec, 60);
    const timer = setTimeout(() => setRemainingSec(remainingSec - waitSec), waitSec * 1000);
    return () => clearTimeout(timer);
  }, [remainingSec]);

  return { remainingSec, startRetryAfter: setRemainingSec };
};
