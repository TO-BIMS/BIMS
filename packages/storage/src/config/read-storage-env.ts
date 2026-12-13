// R2 환경 변수 (12번 "버킷"). 버킷 이름·주소를 코드에 하드코딩하지 않는다.
// 호출할 때 읽어서, 값이 없으면 그 요청만 500 INTERNAL이 되게 한다(빌드는 막지 않는다).
// SPEC: 12 PM 결정(2026-12-13) 형 변환·객체 변환 없이 변수를 하나씩 읽는다(반환 모양·문구 그대로)

export type StorageEnv = {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  publicBucket: string;
  privateBucket: string;
  /** 공개 버킷 주소, 끝에 / 없음 */
  publicUrl: string;
};

const requireEnv = (name: string): string => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`[@repo/storage] ${name} 환경 변수가 없습니다. .env.example을 확인해 주세요.`);
  }
  return value;
};

export const readStorageEnv = (): StorageEnv => ({
  accountId: requireEnv('R2_ACCOUNT_ID'),
  accessKeyId: requireEnv('R2_ACCESS_KEY_ID'),
  secretAccessKey: requireEnv('R2_SECRET_ACCESS_KEY'),
  publicBucket: requireEnv('R2_BUCKET_PUBLIC'),
  privateBucket: requireEnv('R2_BUCKET_PRIVATE'),
  publicUrl: requireEnv('R2_PUBLIC_URL').replace(/\/+$/, ''),
});
