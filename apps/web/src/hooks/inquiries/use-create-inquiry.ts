import { useMutation } from '@tanstack/react-query';

import { createInquiry } from '@/api/inquiries';
import { ANALYTICS_EVENTS, trackEvent } from '@/lib/analytics';

export const useCreateInquiry = () =>
  useMutation({
    mutationFn: createInquiry,
    onSuccess: (_data, request) =>
      trackEvent(ANALYTICS_EVENTS.INQUIRY_SUBMIT, { type: request.type }),
  });
