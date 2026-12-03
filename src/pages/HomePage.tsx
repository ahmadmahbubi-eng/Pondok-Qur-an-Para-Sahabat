import { usePageSeo } from '../hooks/usePageSeo';
import { useCms } from '../context/CmsContext';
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
import { CustomSectionRenderer } from '../components/CustomSectionRenderer';

export function HomePage() {
  const { cms } = useCms();

  usePageSeo({
    title: cms.site.seoDefaultTitle,
    description: cms.site.seoDefaultDescription,
  });

  const sectionComponents = {
    hero: <HeroSection key="hero" />,
    'about-pillars': <AboutAndPillarsSection key="about-pillars" />,
    'education-units': <EducationUnitsSection key="education-units" />,
    'six-year-journey': <SixYearJourneySection key="six-year-journey" />,
    'programs-beyond': <ProgramsAndBeyondSection key="programs-beyond" />,
    'future-generation': <FutureGenerationSection key="future-generation" />,
    'holistic-growth': <HolisticGrowthSection key="holistic-growth" />,
    'leadership-facilities': <LeadershipAndFacilitiesSection key="leadership-facilities" />,
    'fees-requirements': <FeesAndRequirementsSection key="fees-requirements" />,
    'faq-cta': <FaqAndFinalCtaSection key="faq-cta" />,
  };

  return (
    <>
      {cms.homeSectionOrder
        .filter((item) => item.visible)
        .map((item) => sectionComponents[item.id] ?? null)}

      {[...cms.homeCustomSections]
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((sec) => (
          <CustomSectionRenderer key={sec.id} section={sec} />
        ))}
    </>
  );
}
