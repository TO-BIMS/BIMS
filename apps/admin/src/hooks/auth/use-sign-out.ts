import { useMutation } from '@tanstack/react-query';

import { signOut } from '@/api/auth';

// 성공하면 화면이 로그인 화면을 새로 열어 이동하므로 캐시를 따로 무효화하지 않는다
export const useSignOut = () => useMutation({ mutationFn: signOut });
