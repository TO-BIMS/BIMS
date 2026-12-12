// R2 환경 변수 (12번 "버킷"). 버킷 이름·주소를 코드에 하드코딩하지 않는다.
// 호출할 때 읽어서, 값이 없으면 그 요청만 500 INTERNAL이 되게 한다(빌드는 막지 않는다).

export type StorageEnv = {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  publicBucket: string;
  privateBucket: string;
  /** 공개 버킷 주소, 끝에 / 없음 */
  publicUrl: string;
};

const ENV_NAMES = {
  accountId: 'R2_ACCOUNT_ID',
  accessKeyId: 'R2_ACCESS_KEY_ID',
  secretAccessKey: 'R2_SECRET_ACCESS_KEY',
  publicBucket: 'R2_BUCKET_PUBLIC',
  privateBucket: 'R2_BUCKET_PRIVATE',
  publicUrl: 'R2_PUBLIC_URL',
} as const satisfies Record<keyof StorageEnv, string>;

export const readStorageEnv = (): StorageEnv => {
  const entries = Object.entries(ENV_NAMES).map(([field, name]) => {
    const value = process.env[name];
    if (!value) {
      throw new Error(
        `[@repo/storage] ${name} 환경 변수가 없습니다. .env.example을 확인해 주세요.`,
      );
    }
    return [field, value];
  });
  const env = Object.fromEntries(entries) as StorageEnv;
  return { ...env, publicUrl: env.publicUrl.replace(/\/+$/, '') };
};
