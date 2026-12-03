import {
  Archive,
  BedDouble,
  BookHeart,
  BookMarked,
  BookOpen,
  GraduationCap,
  Shirt,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { studentSuppliesContent, type StudentSupplyItem } from '../../data/institution';

function renderSupplyIcon(key: StudentSupplyItem['iconKey']) {
  const props = { className: 'w-5 h-5 text-[#08452E] stroke-[1.75]', 'aria-hidden': true as const };
  switch (key) {
    case 'wardrobe':
      return <Archive {...props} />;
    case 'shirt':
      return <Shirt {...props} />;
    case 'bed':
      return <BedDouble {...props} />;
    case 'quran':
      return <BookMarked {...props} />;
    case 'book-heart':
      return <BookHeart {...props} />;
    case 'book-open':
      return <BookOpen {...props} />;
    case 'graduation':
      return <GraduationCap {...props} />;
  }
}

export function LeadershipAndFacilitiesSection() {
  const { cms } = useCms();
  const { leadership } = cms;

  return (
    <>
      {/* SAMBUTAN PIMPINAN — Refined Editorial Layout Without Photo Box or Duplicate Name */}
      {leadership.visible && (
        <section
          id="sambutan-pimpinan"
          className="bg-[#F2F7F3] py-16 sm:py-20 lg:py-24 border-t border-[#052E20]/10"
        >
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#126448]">
                {leadership.eyebrow}
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-[#052E20] leading-[1.12]">
                {leadership.headlineLine1}
                <span className="block text-[#126448] mt-1">{leadership.headlineLine2}</span>
              </h2>
            </div>

            <div className="pt-6 border-t border-[#052E20]/14 space-y-5 text-[15px] sm:text-base text-[#171717]/84 leading-[1.9]">
              <p className="font-quote text-2xl sm:text-[28px] italic text-[#08452E]">
                {leadership.opening}
              </p>
              {leadership.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            {/* Single Dignified Signature — Leader Name & Role Displayed Exactly Once */}
            <div className="pt-6 border-t border-[#052E20]/14">
              <p className="text-lg sm:text-xl font-extrabold text-[#052E20] tracking-tight">
                {leadership.leaderName}
              </p>
              <p className="mt-1 text-sm font-medium text-[#126448]">{leadership.leaderRole}</p>
            </div>
          </div>
        </section>
      )}

      {/* FASILITAS & PERLENGKAPAN SANTRI — Clean Pure White & Jade Accents */}
      <section
        id="fasilitas-santri"
        className="bg-[#FFFFFF] py-16 sm:py-20 lg:py-24 border-t border-[#052E20]/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10 border-b border-[#052E20]/12 items-end">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#00B5B9]">
                {studentSuppliesContent.eyebrow}
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-[40px] font-extrabold text-[#052E20] leading-[1.12]">
                {studentSuppliesContent.headline}
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm text-[#171717]/72 leading-relaxed">
                {studentSuppliesContent.distinctionNote}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-10">
            {studentSuppliesContent.items.map((item, idx) => (
              <div
                key={item.id}
                className="bg-[#F2F7F3] border border-[#052E20]/10 p-6 flex flex-col justify-between space-y-5"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center justify-center w-10 h-10 bg-[#FFFFFF] border border-[#126448]/25">
                    {renderSupplyIcon(item.iconKey)}
                  </span>
                  <span className="text-xs font-bold text-[#126448]/60 tabular-nums">
                    0{idx + 1}
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#052E20]">{item.name}</h3>
                  <p className="mt-2 text-sm text-[#171717]/72 leading-relaxed">{item.detail}</p>
                </div>
              </div>
            ))}

            <div className="bg-[#08452E] text-[#F2F7F3] p-6 flex flex-col justify-between space-y-5 border border-[#126448]">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#C5F65C]">
                Keunggulan Tambahan
              </p>
              <div>
                <h3 className="text-xl font-extrabold text-[#FFFFFF] leading-snug">
                  {cms.admission.drinkingWaterBenefit}
                </h3>
                <p className="mt-2 text-xs text-[#F2F7F3]/75 leading-relaxed">
                  Tercantum pada brosur resmi TP {cms.admission.academicYear}. Konfirmasikan detail
                  perlengkapan dan fasilitas fisik unit pilihan Anda bersama admin PQPS.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
