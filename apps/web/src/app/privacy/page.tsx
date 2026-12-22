import { LegalPage } from '@/components/pages/legal';
import { getPrivacyPolicy } from '@/content/legal';

const PrivacyPage = () => <LegalPage document={getPrivacyPolicy()} />;

export default PrivacyPage;
