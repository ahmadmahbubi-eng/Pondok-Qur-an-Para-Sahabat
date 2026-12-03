import { ExternalLink, MapPin, MessageCircle } from 'lucide-react';
import { usePageSeo } from '../hooks/usePageSeo';
import { PageBanner } from '../components/PageBanner';
import { buildWhatsAppLink, contactInfo } from '../data/contact';
import { siteConfig } from '../config/siteConfig';

export function ContactPage() {
  usePageSeo({
    title: 'Hubungi Kami — Alamat & WhatsApp Resmi PQPS',
    description:
      'Alamat resmi Pondok Qur’an Para Sahabat (PQPS) di Desa Pelayangan, Muara Tembesi, Batang Hari, Jambi. WhatsApp Pendaftaran: 0853-6407-1134 dan 0822-9916-5290.',
  });

  const hasVerifiedMapEmbed = Boolean(contactInfo.googleMapsEmbedUrl);

  return (
    <>
      <PageBanner
        eyebrow={`Kontak Resmi · ${siteConfig.abbreviation}`}
        title="Hubungi Pondok Qur’an Para Sahabat"
        subtitle="Silakan menghubungi admin pendaftaran resmi atau berkunjung langsung ke lokasi pondok untuk memperoleh informasi yang akurat."
        breadcrumbs={[
          { label: 'Beranda', to: '/' },
          { label: 'Hubungi Kami' },
        ]}
      />

      <section className="bg-[#F2F7F3] py-16 sm:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Official Contact Details */}
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-[#FFFFFF] border border-[#052E20]/12 p-8 space-y-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#00B5B9]">
                  Alamat Resmi
                </p>
                <h2 className="mt-2 text-3xl font-extrabold text-[#052E20]">
                  {contactInfo.institutionName}
                </h2>
              </div>

              <div className="flex items-start gap-3 text-base text-[#171717]/82 leading-relaxed">
                <MapPin className="w-5 h-5 text-[#126448] mt-1 shrink-0" />
                <div>
                  {contactInfo.addressLines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              </div>

              <div className="pt-5 border-t border-[#052E20]/12 space-y-3">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#126448]">
                  WhatsApp Pendaftaran Resmi
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {contactInfo.whatsappAdmins.map((admin, index) => (
                    <a
                      key={admin.id}
                      href={buildWhatsAppLink(index === 0 ? 0 : 1)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-4 bg-[#052E20] hover:bg-[#08452E] text-[#F2F7F3] transition-colors flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#C5F65C]">
                          {admin.label}
                        </p>
                        <p className="mt-1 text-base font-bold tabular-nums">
                          {admin.displayPhone}
                        </p>
                      </div>
                      <MessageCircle className="w-5 h-5 text-[#C5F65C] shrink-0" />
                    </a>
                  ))}
                </div>
              </div>

              <div className="pt-5 border-t border-[#052E20]/12 space-y-3">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#126448]">
                  Media Sosial Resmi
                </p>
                <div className="divide-y divide-[#052E20]/10 text-sm">
                  <a
                    href={contactInfo.socialMedia.facebook.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3 flex items-center justify-between text-[#052E20] hover:text-[#126448]"
                  >
                    <span>
                      <strong>Facebook</strong> · {contactInfo.socialMedia.facebook.handle}
                    </span>
                    <ExternalLink className="w-4 h-4 text-[#00B5B9]" />
                  </a>
                  <a
                    href={contactInfo.socialMedia.instagram.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3 flex items-center justify-between text-[#052E20] hover:text-[#126448]"
                  >
                    <span>
                      <strong>Instagram</strong> · {contactInfo.socialMedia.instagram.handle}
                    </span>
                    <ExternalLink className="w-4 h-4 text-[#00B5B9]" />
                  </a>
                  <a
                    href={contactInfo.socialMedia.youtube.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3 flex items-center justify-between text-[#052E20] hover:text-[#126448]"
                  >
                    <span>
                      <strong>YouTube</strong> · {contactInfo.socialMedia.youtube.handle}
                    </span>
                    <ExternalLink className="w-4 h-4 text-[#00B5B9]" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Configurable Google Maps Area */}
          <div className="lg:col-span-6">
            {hasVerifiedMapEmbed ? (
              <div className="bg-[#FFFFFF] border border-[#052E20]/12 overflow-hidden">
                <iframe
                  title="Lokasi Resmi Pondok Qur’an Para Sahabat"
                  src={contactInfo.googleMapsEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-[460px] border-0"
                />
              </div>
            ) : (
              <div className="relative bg-[#052E20] text-[#F2F7F3] border border-[#126448] p-8 sm:p-12 min-h-[460px] flex flex-col justify-between space-y-8 overflow-hidden">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-40 bg-pqps-arches opacity-85 pointer-events-none"
                />
                <div className="relative space-y-3">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C5F65C]">
                    Peta Lokasi Resmi
                  </p>
                  <h2 className="text-3xl sm:text-4xl font-extrabold text-[#FFFFFF] leading-tight">
                    Desa Pelayangan, Muara Tembesi, Batang Hari, Jambi
                  </h2>
                  <p className="text-sm text-[#F2F7F3]/78 leading-relaxed">
                    Untuk menjaga akurasi titik lokasi tanpa mengarang koordinat peta, silakan buka
                    pencarian lokasi resmi di Google Maps atau minta share lokasi langsung melalui
                    Admin Pendaftaran PQPS.
                  </p>
                </div>

                <div className="relative space-y-3">
                  <a
                    href={contactInfo.googleMapsSearchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#C5F65C] hover:bg-[#d5fa82] text-[#052E20] text-sm font-bold transition-colors"
                  >
                    <MapPin className="w-4 h-4" />
                    <span>Buka Pencarian Lokasi di Google Maps</span>
                  </a>
                  <a
                    href={buildWhatsAppLink(
                      0,
                      'Assalamu’alaikum, mohon dikirimkan share lokasi resmi Pondok Qur’an Para Sahabat untuk keperluan kunjungan.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 border border-[#F2F7F3]/30 hover:border-[#C5F65C] text-[#F2F7F3] text-sm font-semibold transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#C5F65C]" />
                    <span>Minta Share Lokasi via WhatsApp Admin</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
