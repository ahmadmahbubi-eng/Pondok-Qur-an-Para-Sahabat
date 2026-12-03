import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { buildWhatsAppLink, contactInfo } from '../data/contact';

export function FloatingWhatsApp() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Desktop Floating WhatsApp Popover */}
      <div className="hidden md:block fixed bottom-6 right-6 z-40 no-print">
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="mb-3 w-80 bg-[#FFFFFF] border border-[#052E20]/15 shadow-[0_20px_48px_rgba(5,46,32,0.22)] overflow-hidden"
            >
              <div className="bg-[#052E20] text-[#F2F7F3] px-5 py-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#C5F65C]">
                    Admin Resmi PQPS
                  </p>
                  <p className="text-base font-bold mt-0.5 text-[#FFFFFF]">
                    Konsultasi Pendaftaran
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Tutup panel WhatsApp"
                  className="p-1 text-[#F2F7F3]/70 hover:text-[#C5F65C]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 space-y-2.5">
                <p className="text-xs text-[#171717]/72 leading-relaxed">
                  Silakan hubungi admin pendaftaran resmi Pondok Qur’an Para Sahabat untuk informasi
                  PPDB 2027/2028.
                </p>
                {contactInfo.whatsappAdmins.map((admin, index) => (
                  <a
                    key={admin.id}
                    href={buildWhatsAppLink(index === 0 ? 0 : 1)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 bg-[#F2F7F3] hover:bg-[#08452E] text-[#052E20] hover:text-[#FFFFFF] transition-colors border border-[#052E20]/10"
                  >
                    <div>
                      <p className="text-xs opacity-75">{admin.label}</p>
                      <p className="text-sm font-bold tabular-nums">{admin.displayPhone}</p>
                    </div>
                    <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label="Konsultasi WhatsApp Admin PQPS"
          className="inline-flex items-center gap-2.5 px-5 py-3 bg-[#052E20] hover:bg-[#08452E] text-[#F2F7F3] border border-[#C5F65C]/45 shadow-[0_12px_28px_rgba(5,46,32,0.28)] transition-colors text-sm font-semibold whitespace-nowrap"
        >
          <MessageCircle className="w-4 h-4 text-[#C5F65C]" aria-hidden="true" />
          <span>WhatsApp Admin</span>
        </button>
      </div>

      {/* Mobile Compact Sticky Bottom CTA (<= 56px height) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#052E20]/96 backdrop-blur-md border-t border-[#126448]/70 px-3 py-2 no-print">
        <div className="grid grid-cols-2 gap-2">
          <Link
            to="/ppdb"
            className="inline-flex items-center justify-center h-11 px-3 bg-[#C5F65C] text-[#052E20] text-xs font-bold whitespace-nowrap"
          >
            Daftar Santri Baru
          </Link>
          <a
            href={buildWhatsAppLink(0)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 h-11 px-3 border border-[#F2F7F3]/25 bg-[#08452E] text-[#F2F7F3] text-xs font-semibold whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4 text-[#C5F65C]" aria-hidden="true" />
            <span>WhatsApp Admin</span>
          </a>
        </div>
      </div>
    </>
  );
}
