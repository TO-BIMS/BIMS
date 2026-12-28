import type { Metadata } from 'next';

import {
  DifferenceSection,
  FaqSection,
  FeaturesSection,
  HeroSection,
  ScopeSection,
} from '@/components/pages/home';
import { createPageMetadata } from '@/lib/metadata';

export const generateMetadata = (): Metadata => createPageMetadata();

const HomePage = () => (
  <>
    <HeroSection />
    <DifferenceSection />
    <ScopeSection />
    <FeaturesSection />
    <FaqSection />
  </>
);

export default HomePage;
