import mongoose from 'mongoose';

// 앱 전체가 MongoClient 하나(커넥션 풀 하나)를 쓴다.
// - mongoose 모델: connectDB()
// - Better Auth 어댑터처럼 네이티브 드라이버가 필요한 곳: getMongoClient() / getMongoDb()
// 서버리스(Vercel)에서는 요청마다 모듈이 다시 평가될 수 있어 globalThis에 캐시한다.

type MongoClient = InstanceType<typeof mongoose.mongo.MongoClient>;
type Db = ReturnType<MongoClient['db']>;

type MongoCache = {
  client: MongoClient | null;
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const globalForMongo = globalThis as typeof globalThis & { __mongo?: MongoCache };

const cache: MongoCache = globalForMongo.__mongo ?? { client: null, conn: null, promise: null };
globalForMongo.__mongo = cache;

const readUri = (): string => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      '[@repo/db] MONGODB_URI 환경 변수가 없습니다. 앱 폴더의 .env.example을 복사해 .env.local을 만들고 값을 넣어 주세요.',
    );
  }
  return uri;
};

/**
 * 공용 MongoClient. 동기로 돌려주며, 드라이버가 첫 쿼리 때 자동으로 연결한다.
 * mongoose에 내장된 드라이버(mongoose.mongo)로 만들어 mongoose와 같은 인스턴스를 쓴다.
 */
export const getMongoClient = (): MongoClient => {
  if (!cache.client) {
    cache.client = new mongoose.mongo.MongoClient(readUri());
  }
  return cache.client;
};

/** 연결 문자열의 기본 DB(예: `bims`). */
export const getMongoDb = (): Db => getMongoClient().db();

const connectMongoose = async (): Promise<typeof mongoose> => {
  const client = getMongoClient();
  await client.connect();
  mongoose.set('bufferCommands', false);
  if (mongoose.connection.readyState === mongoose.ConnectionStates.disconnected) {
    mongoose.connection.setClient(client);
  }
  return mongoose;
};

export const connectDB = async (): Promise<typeof mongoose> => {
  if (cache.conn) {
    return cache.conn;
  }

  cache.promise ??= connectMongoose();

  try {
    cache.conn = await cache.promise;
  } catch (error) {
    cache.promise = null;
    throw error;
  }

  return cache.conn;
};
