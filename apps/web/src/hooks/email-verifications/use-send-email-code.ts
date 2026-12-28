import { useMutation } from '@tanstack/react-query';

import { sendEmailCode } from '@/api/email-verifications';

export const useSendEmailCode = () => useMutation({ mutationFn: sendEmailCode });
