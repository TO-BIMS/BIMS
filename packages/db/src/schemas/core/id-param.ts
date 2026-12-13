import { idSchema } from './id-schema';

/** 00번 `idParam`: 경로의 `[id]`도 `Id` 형식으로 검사한다(틀리면 400) */
export const idParam = idSchema;
