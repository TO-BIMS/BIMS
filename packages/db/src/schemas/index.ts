// 요청·응답 Zod 스키마 진입점(`@repo/db/schemas`). 00번 "API 스키마".
// mongoose·server-only를 import하지 않아 "use client" 컴포넌트에서도 쓸 수 있다.
// 두 앱 이상이 쓰는 스키마만 여기 둔다. 한 앱만 쓰는 스키마는 그 앱의 src/lib/schema/<관심사>/.
export * from './attendance';
export * from './auth';
export * from './core';
export * from './courses';
export * from './invites';
export * from './uploads';
