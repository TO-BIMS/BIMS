// 서버 전용: "use client" 파일에서 import하면 빌드 오류가 난다.
import 'server-only';

export { connectDB, getMongoClient, getMongoDb } from './lib/connect';

// 모델·여러 앱이 함께 쓰는 Zod 스키마·공용 상수는 docs/specs/01-data-model.md 작업에서 추가한다.
