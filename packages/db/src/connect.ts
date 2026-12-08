import mongoose from 'mongoose';

// 서버리스(Vercel)에서는 요청마다 모듈이 다시 평가될 수 있어 연결을 globalThis에 캐시한다.
type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const globalForMongoose = globalThis as typeof globalThis & { __mongoose?: MongooseCache };

const cache: MongooseCache = globalForMongoose.__mongoose ?? { conn: null, promise: null };
globalForMongoose.__mongoose = cache;

export const connectDB = async (): Promise<typeof mongoose> => {
  if (cache.conn) {
    return cache.conn;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      '[@repo/db] MONGODB_URI 환경 변수가 없습니다. 앱 폴더의 .env.example을 복사해 .env.local을 만들고 값을 넣어 주세요.',
    );
  }

  if (!cache.promise) {
    cache.promise = mongoose.connect(uri, { bufferCommands: false });
  }

  try {
    cache.conn = await cache.promise;
  } catch (error) {
    cache.promise = null;
    throw error;
  }

  return cache.conn;
};
