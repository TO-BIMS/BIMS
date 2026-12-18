import { useMutation } from '@tanstack/react-query';

import { signUp } from '@/api/auth';
import { ANALYTICS_EVENTS, trackEvent } from '@/lib/analytics';

// 성공하면 화면이 페이지를 새로 열어 이동하므로 캐시를 따로 무효화하지 않는다
export const useSignUp = () =>
  useMutation({
    mutationFn: signUp,
    // 02번: 서버 응답 성공 뒤에 보낸다. 개인정보 값은 넣지 않는다
    onSuccess: () => trackEvent(ANALYTICS_EVENTS.SIGN_UP),
  });
