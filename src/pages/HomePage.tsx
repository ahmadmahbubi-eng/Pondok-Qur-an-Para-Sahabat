import { usePageSeo } from '../hooks/usePageSeo';
import { HeroSection } from '../components/sections/HeroSection';
import { AboutAndPillarsSection } from '../components/sections/AboutAndPillarsSection';
import { EducationUnitsSection } from '../components/sections/EducationUnitsSection';
import { SixYearJourneySection } from '../components/sections/SixYearJourneySection';
import { ProgramsAndBeyondSection } from '../components/sections/ProgramsAndBeyondSection';
import { LeadershipAndFacilitiesSection } from '../components/sections/LeadershipAndFacilitiesSection';
import { FeesAndRequirementsSection } from '../components/sections/FeesAndRequirementsSection';
import { FaqAndFinalCtaSection } from '../components/sections/FaqAndFinalCtaSection';

export function HomePage() {
  usePageSeo({
    title: 'Pondok Qur’an Para Sahabat (PQPS) — Mencintai Allah dan Rasul Sekokoh Para Sahabat',
    description:
      'Website resmi Pondok Qur’an Para Sahabat (PQPS), Muara Tembesi, Batang Hari, Jambi. Informasi program tahsin, tahfizhul Qur’an, bahasa Arab, dan PPDB Tahun Pelajaran 2027/2028.',
  });

  return (
    <>
      <HeroSection />
      <AboutAndPillarsSection />
      <EducationUnitsSection />
      <SixYearJourneySection />
      <ProgramsAndBeyondSection />
      <LeadershipAndFacilitiesSection />
      <FeesAndRequirementsSection />
      <FaqAndFinalCtaSection />
    </>
  );
}
