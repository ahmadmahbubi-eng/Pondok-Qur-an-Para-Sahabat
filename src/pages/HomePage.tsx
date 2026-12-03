import { usePageSeo } from '../hooks/usePageSeo';
import { HeroSection } from '../components/sections/HeroSection';
import { AboutAndPillarsSection } from '../components/sections/AboutAndPillarsSection';
import { EducationUnitsSection } from '../components/sections/EducationUnitsSection';
import { SixYearJourneySection } from '../components/sections/SixYearJourneySection';
import { ProgramsAndBeyondSection } from '../components/sections/ProgramsAndBeyondSection';
import { FutureGenerationSection } from '../components/sections/FutureGenerationSection';
import { HolisticGrowthSection } from '../components/sections/HolisticGrowthSection';
import { LeadershipAndFacilitiesSection } from '../components/sections/LeadershipAndFacilitiesSection';
import { FeesAndRequirementsSection } from '../components/sections/FeesAndRequirementsSection';
import { FaqAndFinalCtaSection } from '../components/sections/FaqAndFinalCtaSection';

export function HomePage() {
  usePageSeo({
    title: 'Pondok Qur’an Para Sahabat (PQPS) — Mencintai Allah dan Rasul Sekokoh Para Sahabat',
    description:
      'Website resmi Pondok Qur’an Para Sahabat (PQPS), Muara Tembesi, Batang Hari, Jambi. Informasi program tahsin, tahfizhul Qur’an, bahasa Arab, Robotik & STEAM, pengembangan diri, Rihlah Santri, Pesantren Ramah Anak, dan PPDB TP 2027/2028.',
  });

  return (
    <>
      <HeroSection />
      <AboutAndPillarsSection />
      <EducationUnitsSection />
      <SixYearJourneySection />
      <ProgramsAndBeyondSection />
      <FutureGenerationSection />
      <HolisticGrowthSection />
      <LeadershipAndFacilitiesSection />
      <FeesAndRequirementsSection />
      <FaqAndFinalCtaSection />
    </>
  );
}
