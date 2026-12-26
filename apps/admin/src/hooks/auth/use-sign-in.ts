import { useMutation } from '@tanstack/react-query';

import { signIn } from '@/api/auth';

// 성공하면 화면이 페이지를 새로 열어 이동하므로 캐시를 따로 무효화하지 않는다
export const useSignIn = () => useMutation({ mutationFn: signIn });
