import { LegalPage } from '@/components/pages/legal';
import { getConsentDocument } from '@/content/legal';

const TermsPage = () => <LegalPage document={getConsentDocument('TERMS')} />;

export default TermsPage;
