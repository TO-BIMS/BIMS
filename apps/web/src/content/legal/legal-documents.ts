import { LEGAL_VERSIONS, type ConsentKind } from '@repo/db/constants';

import { PRIVACY_POLICY_VERSION } from '@/lib/constants';
import type { LegalDocument } from '@/types/legal';

import { age14 } from './age-14/1.0';
import { application } from './application/1.0';
import { inquiry } from './inquiry/1.0';
import { link } from './link/1.0';
import { privacyPolicy } from './privacy-policy/1.0';
import { signupPrivacy } from './signup-privacy/1.0';
import { terms } from './terms/1.0';

// 버전을 올리면 새 파일을 여기에 더한다. 이전 버전은 동의 기록과 맞춰 보려고 지우지 않는다(16번)
const CONSENT_DOCUMENTS: Record<ConsentKind, LegalDocument[]> = {
  TERMS: [terms],
  PRIVACY: [signupPrivacy],
  AGE_14: [age14],
  APPLICATION: [application],
  LINK: [link],
  INQUIRY: [inquiry],
};
const PRIVACY_POLICIES = [privacyPolicy];

const findVersion = (documents: LegalDocument[], version: string) => {
  const document = documents.find((item) => item.version === version);
  if (!document) throw new Error(`약관 ${version} 버전 파일이 없습니다`);
  return document;
};

export const getConsentDocument = (kind: ConsentKind) =>
  findVersion(CONSENT_DOCUMENTS[kind], LEGAL_VERSIONS[kind]);

export const getPrivacyPolicy = () => findVersion(PRIVACY_POLICIES, PRIVACY_POLICY_VERSION);
