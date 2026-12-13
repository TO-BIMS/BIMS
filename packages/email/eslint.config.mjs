import { base } from '@repo/eslint-config/base';
import globals from 'globals';

// 서버 전용 패키지: Node globals
export default [...base, { languageOptions: { globals: { ...globals.node } } }];
