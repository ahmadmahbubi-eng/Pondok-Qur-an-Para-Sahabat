import { useState } from 'react';
import {
  Archive,
  BedDouble,
  BookHeart,
  BookMarked,
  BookOpen,
  GraduationCap,
  Shirt,
} from 'lucide-react';
import { siteConfig } from '../../config/siteConfig';
import {
  leadershipGreeting,
  studentSuppliesContent,
  type StudentSupplyItem,
} from '../../data/institution';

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
  const [portraitFailed, setPortraitFailed] = useState(false);
  const hasPortrait =
    Boolean(siteConfig.brandingAssets.leadershipPortraitUrl) && !portraitFailed;

  return (
    <>
      {/* SAMBUTAN PIMPINAN — Soft White Editorial Canvas */}
      {siteConfig.sectionVisibility.leadershipGreetingSection && (
        <section
          id="sambutan-pimpinan"
          className="bg-[#F2F7F3] py-16 sm:py-20 lg:py-24 border-t border-[#052E20]/10"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
              {/* Portrait Column — Official Photo Slot */}
              <div className="lg:col-span-4 space-y-4">
                {hasPortrait ? (
                  <div className="border border-[#052E20]/15 overflow-hidden bg-[#FFFFFF]">
                    <img
                      src={siteConfig.brandingAssets.leadershipPortraitUrl}
                      alt={leadershipGreeting.leaderName}
                      referrerPolicy="no-referrer"
                      onError={() => setPortraitFailed(true)}
                      className="w-full aspect-[3/4] object-cover"
                    />
                  </div>
                ) : (
                  <div className="relative aspect-[3/4] bg-[#052E20] text-[#F2F7F3] border border-[#126448] p-8 flex flex-col justify-between overflow-hidden">
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-32 bg-pqps-arches opacity-90 pointer-events-none"
                    />
                    <div className="relative flex items-center justify-between text-xs font-bold tracking-[0.14em] uppercase text-[#C5F65C]">
                      <span>PQPS</span>
                      <span className="text-[#00B5B9]">Pimpinan</span>
                    </div>

                    <div className="relative space-y-4 text-center py-6">
                      <div className="mx-auto w-20 h-20 border border-[#C5F65C]/50 bg-[#08452E] flex items-center justify-center text-2xl font-extrabold text-[#C5F65C]">
                        AM
                      </div>
                      <p className="font-arabic text-2xl text-[#FFFFFF]">
                        بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                      </p>
                      <p className="text-xs text-[#F2F7F3]/70 leading-relaxed max-w-[220px] mx-auto">
                        Ruang khusus foto potret resmi Pimpinan Pondok Qur’an Para Sahabat.
                      </p>
                    </div>

                    <div className="relative pt-4 border-t border-[#F2F7F3]/15">
                      <p className="text-base font-bold text-[#FFFFFF]">
                        {leadershipGreeting.leaderName}
                      </p>
                      <p className="text-xs text-[#C5F65C] mt-0.5">
                        {leadershipGreeting.leaderRole}
                      </p>
                    </div>
                  </div>
                )}

                <div className="space-y-0.5">
                  <p className="text-lg font-extrabold text-[#052E20]">
                    {leadershipGreeting.leaderName}
                  </p>
                  <p className="text-sm text-[#171717]/70">{leadershipGreeting.leaderRole}</p>
                </div>
              </div>

              {/* Editorial Greeting Text */}
              <div className="lg:col-span-8 space-y-6">
                <div className="space-y-3">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#126448]">
                    {leadershipGreeting.eyebrow}
                  </p>
                  <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#052E20] leading-[1.12]">
                    {leadershipGreeting.headlineLine1}
                    <span className="block text-[#126448] mt-1">
                      {leadershipGreeting.headlineLine2}
                    </span>
                  </h2>
                </div>

                <div className="pt-5 border-t border-[#052E20]/12 space-y-4 text-[15px] sm:text-base text-[#171717]/82 leading-[1.85] max-w-2xl">
                  <p className="font-quote text-2xl italic text-[#08452E]">
                    {leadershipGreeting.opening}
                  </p>
                  {leadershipGreeting.paragraphs.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>

                {leadershipGreeting.publicationStatus === 'draft' && (
                  <p className="pt-5 border-t border-[#052E20]/10 text-xs text-[#171717]/55 leading-relaxed max-w-2xl">
                    Status Naskah: Draft · {leadershipGreeting.draftNotice}
                  </p>
                )}
              </div>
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

            {/* 8th Summary Cell: Highlighted Benefit */}
            <div className="bg-[#08452E] text-[#F2F7F3] p-6 flex flex-col justify-between space-y-5 border border-[#126448]">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#C5F65C]">
                Keunggulan Tambahan
              </p>
              <div>
                <h3 className="text-xl font-extrabold text-[#FFFFFF] leading-snug">
                  Gratis Air Minum Sampai Tamat
                </h3>
                <p className="mt-2 text-xs text-[#F2F7F3]/75 leading-relaxed">
                  Tercantum pada brosur resmi TP 2027/2028. Konfirmasikan detail perlengkapan dan
                  fasilitas fisik unit pilihan Anda bersama admin PQPS.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
