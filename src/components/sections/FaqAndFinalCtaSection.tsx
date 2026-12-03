import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, MessageCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { type FaqItem } from '../../data/faq';
import { finalCtaContent } from '../../data/institution';
import { siteConfig } from '../../config/siteConfig';
import { useCms } from '../../context/CmsContext';
import { buildWhatsAppLink } from '../../data/contact';
import { GeometricCornerOrnament } from '../GeometricCornerOrnament';

type FilterCategory = 'semua' | FaqItem['category'];

const FAQ_CATEGORIES: { key: FilterCategory; label: string }[] = [
  { key: 'semua', label: 'Semua Topik' },
  { key: 'profil', label: 'Profil' },
  { key: 'pendidikan', label: 'Pendidikan' },
  { key: 'biaya', label: 'Biaya' },
  { key: 'pendaftaran', label: 'Pendaftaran' },
];

export function FaqAndFinalCtaSection() {
  const { cms } = useCms();
  const faqItems = cms.faqs;
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('semua');
  const [openFaqId, setOpenFaqId] = useState<string | null>(faqItems[0]?.id ?? null);

  const filteredFaqs =
    selectedCategory === 'semua'
      ? faqItems
      : faqItems.filter((item) => item.category === selectedCategory);

  return (
    <>
      {/* FAQ ACCORDION — Crisp Pure White with Emerald/Jade Controls */}
      <section
        id="faq"
        className="bg-[#FFFFFF] py-16 sm:py-20 lg:py-24 border-t border-[#052E20]/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#00B5B9]">
                  Pertanyaan yang Sering Diajukan
                </p>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-[#052E20] leading-[1.12]">
                  Informasi Penting bagi Calon Wali Santri.
                </h2>
                <p className="text-sm text-[#171717]/72 leading-relaxed">
                  Seluruh jawaban disusun berdasarkan informasi resmi Pondok Qur’an Para Sahabat.
                  Untuk pertanyaan khusus, silakan hubungi admin pendaftaran.
                </p>
              </div>

              {/* Interactive Category Filter Buttons */}
              <div
                role="tablist"
                aria-label="Filter kategori pertanyaan"
                className="flex flex-wrap gap-1.5"
              >
                {FAQ_CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat.key;
                  return (
                    <button
                      key={cat.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setSelectedCategory(cat.key);
                        const first =
                          cat.key === 'semua'
                            ? faqItems[0]
                            : faqItems.find((f) => f.category === cat.key);
                        setOpenFaqId(first?.id ?? null);
                      }}
                      className={`px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#052E20] text-[#C5F65C]'
                          : 'bg-[#F2F7F3] text-[#052E20] hover:bg-[#08452E]/10'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              <div className="pt-1">
                <a
                  href={buildWhatsAppLink(0)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#08452E] hover:text-[#00B5B9] underline underline-offset-4 decoration-[#126448]/60"
                >
                  <MessageCircle className="w-4 h-4 text-[#009640]" aria-hidden="true" />
                  <span>Tanyakan langsung kepada Admin PQPS</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-8 border-t border-[#052E20]/15 divide-y divide-[#052E20]/12">
              {filteredFaqs.map((item) => {
                const isOpen = openFaqId === item.id;
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                      aria-expanded={isOpen}
                      className="w-full py-5 sm:py-6 flex items-center justify-between gap-4 text-left group"
                    >
                      <span className="text-base sm:text-lg font-bold text-[#052E20] group-hover:text-[#126448] transition-colors">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-[#00B5B9] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <p className="pb-6 text-sm sm:text-[15px] text-[#171717]/78 leading-[1.8] max-w-2xl">
                            {item.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* FINAL EMOTIONAL CALL TO ACTION — Emerald Green with Electric Lime */}
      <section className="relative bg-[#08452E] text-[#F2F7F3] py-20 sm:py-24 lg:py-28 border-t border-[#126448] overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(18,100,72,0.72),transparent_68%),linear-gradient(160deg,#08452E_0%,#052E20_100%)] pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-44 bg-pqps-arches opacity-90 pointer-events-none"
        />
        <GeometricCornerOrnament size="md" className="opacity-85" />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-7">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#C5F65C]">
            {siteConfig.institutionName} · TP {siteConfig.academicYear}
          </p>

          <h2 className="text-3xl sm:text-5xl lg:text-[50px] font-extrabold leading-[1.1] tracking-[-0.025em] text-[#FFFFFF]">
            {finalCtaContent.headlineLines.map((line, index) => (
              <span key={line} className={`block ${index === 1 ? 'text-[#C5F65C]' : ''}`}>
                {line}
              </span>
            ))}
          </h2>

          <p className="text-base sm:text-lg text-[#F2F7F3]/84 leading-[1.8] max-w-2xl mx-auto">
            {finalCtaContent.narrative}
          </p>

          <div className="pt-1">
            <p className="font-quote text-2xl sm:text-[28px] italic text-[#C5F65C]">
              “{siteConfig.officialMotto}”
            </p>
          </div>

          <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/ppdb"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 bg-[#C5F65C] hover:bg-[#d5fa82] text-[#052E20] text-sm font-bold transition-colors"
            >
              <span>{finalCtaContent.primaryCta}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <a
              href={buildWhatsAppLink(0)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 border border-[#F2F7F3]/35 hover:border-[#C5F65C] text-[#FFFFFF] hover:text-[#C5F65C] text-sm font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#C5F65C]" aria-hidden="true" />
              <span>{finalCtaContent.secondaryCta}</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
