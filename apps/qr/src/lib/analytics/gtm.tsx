import { GoogleTagManager } from '@next/third-parties/google';

// GTM 스크립트. NEXT_PUBLIC_GTM_ID는 production에만 등록하므로 Production에서만 렌더된다.
export const Gtm = () => {
  const gtmId = process.env.NEXT_PUBLIC_GTM_ID;
  if (!gtmId) return null;
  return <GoogleTagManager gtmId={gtmId} />;
};
