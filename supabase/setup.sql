-- =============================================================================
-- PQPS DIGITAL ECOSYSTEM V2.1 — SUPABASE PRODUCTION SETUP (IDEMPOTENT)
-- Pondok Qur’an Para Sahabat (PQPS)
-- Motto: "Mencintai Allah dan Rasul Sekokoh Para Sahabat"
-- Target Project: pqps-smart-cms (txrmvasghuqomxydsska · Tokyo ap-northeast-1)
--
-- SAFE TO RE-RUN: Uses CREATE TABLE IF NOT EXISTS, CREATE INDEX IF NOT EXISTS,
-- and INSERT ... ON CONFLICT DO NOTHING. Never drops or truncates tables.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Shared updated_at trigger helper
CREATE OR REPLACE FUNCTION public.pqps_set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- =============================================================================
-- 1. CORE CMS & INSTITUTION TABLES (24 REQUIRED TABLES + SNAPSHOT STORE)
-- =============================================================================

-- 1.1 site_settings
CREATE TABLE IF NOT EXISTS public.site_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  institution_name TEXT NOT NULL,
  abbreviation TEXT NOT NULL DEFAULT 'PQPS',
  official_motto TEXT NOT NULL,
  academic_year TEXT NOT NULL DEFAULT '2027/2028',
  logo_url TEXT NOT NULL DEFAULT '',
  draft_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  published_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.2 theme_settings
CREATE TABLE IF NOT EXISTS public.theme_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  preset TEXT NOT NULL DEFAULT 'emerald-cinematic',
  draft_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  published_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.3 pages
CREATE TABLE IF NOT EXISTS public.pages (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  eyebrow TEXT NOT NULL DEFAULT 'Halaman PQPS',
  seo_title TEXT NOT NULL DEFAULT '',
  meta_description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.4 page_sections
CREATE TABLE IF NOT EXISTS public.page_sections (
  id TEXT PRIMARY KEY,
  page_id TEXT NOT NULL REFERENCES public.pages(id) ON DELETE CASCADE,
  section_type TEXT NOT NULL,
  title TEXT NOT NULL DEFAULT '',
  content_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  visible BOOLEAN NOT NULL DEFAULT TRUE,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.5 navigation
CREATE TABLE IF NOT EXISTS public.navigation (
  id TEXT PRIMARY KEY,
  location TEXT NOT NULL DEFAULT 'header' CHECK (location IN ('header', 'footer')),
  label TEXT NOT NULL,
  path TEXT NOT NULL,
  parent_id TEXT REFERENCES public.navigation(id) ON DELETE CASCADE,
  is_external BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  visible BOOLEAN NOT NULL DEFAULT TRUE,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.6 education_units
CREATE TABLE IF NOT EXISTS public.education_units (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  code TEXT NOT NULL DEFAULT '01',
  name TEXT NOT NULL,
  short_title TEXT NOT NULL DEFAULT '',
  level TEXT NOT NULL,
  mode TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  profile TEXT NOT NULL DEFAULT '',
  data_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.7 programs
CREATE TABLE IF NOT EXISTS public.programs (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'quran-keilmuan',
  short_summary TEXT NOT NULL DEFAULT '',
  data_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.8 fees
CREATE TABLE IF NOT EXISTS public.fees (
  id TEXT PRIMARY KEY,
  academic_year TEXT NOT NULL DEFAULT '2027/2028',
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('pendaftaran', 'awal', 'potongan', 'bulanan', 'fasilitas')),
  amount BIGINT NOT NULL DEFAULT 0,
  amount_label TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.9 admission_settings
CREATE TABLE IF NOT EXISTS public.admission_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  academic_year TEXT NOT NULL DEFAULT '2027/2028',
  status_label TEXT NOT NULL DEFAULT 'Pendaftaran Dibuka',
  is_open BOOLEAN NOT NULL DEFAULT TRUE,
  registration_fee BIGINT NOT NULL DEFAULT 0,
  initial_fee_normal BIGINT NOT NULL DEFAULT 6500000,
  early_discount_amount BIGINT NOT NULL DEFAULT 500000,
  initial_fee_discounted BIGINT NOT NULL DEFAULT 6000000,
  early_discount_label TEXT NOT NULL DEFAULT 'Potongan pelunasan sebelum bulan Februari',
  settlement_deadline TEXT NOT NULL DEFAULT 'Batas akhir pelunasan bulan Juni',
  monthly_spp BIGINT NOT NULL DEFAULT 345000,
  monthly_meals BIGINT NOT NULL DEFAULT 650000,
  monthly_total BIGINT NOT NULL DEFAULT 995000,
  laundry_label TEXT NOT NULL DEFAULT 'Opsional',
  drinking_water_benefit TEXT NOT NULL DEFAULT 'Gratis air minum sampai tamat.',
  unit_scope_notice TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.10 admission_applications (PRIVATE — NEVER PUBLICLY READABLE)
CREATE TABLE IF NOT EXISTS public.admission_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  academic_year TEXT NOT NULL DEFAULT '2027/2028',
  unit_slug TEXT NOT NULL,
  student_name TEXT NOT NULL,
  parent_name TEXT NOT NULL,
  whatsapp_number TEXT NOT NULL,
  origin_school TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  document_paths JSONB NOT NULL DEFAULT '[]'::jsonb,
  review_status TEXT NOT NULL DEFAULT 'baru' CHECK (review_status IN ('baru', 'diverifikasi', 'diterima', 'arsip')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.11 requirements
CREATE TABLE IF NOT EXISTS public.requirements (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  detail TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'utama' CHECK (category IN ('utama', 'kondisional')),
  note TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.12 categories (Gallery categories)
CREATE TABLE IF NOT EXISTS public.categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.13 media_assets (Supabase Storage backed)
CREATE TABLE IF NOT EXISTS public.media_assets (
  id TEXT PRIMARY KEY,
  bucket TEXT NOT NULL DEFAULT 'pqps-public-media' CHECK (bucket IN ('pqps-public-media', 'pqps-private-media')),
  visibility TEXT NOT NULL DEFAULT 'public' CHECK (visibility IN ('public', 'private')),
  storage_path TEXT NOT NULL DEFAULT '',
  filename TEXT NOT NULL,
  original_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  media_type TEXT NOT NULL CHECK (media_type IN ('image', 'video', 'document')),
  size_bytes BIGINT NOT NULL DEFAULT 0,
  width INTEGER,
  height INTEGER,
  url TEXT NOT NULL,
  alt_text TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.14 albums
CREATE TABLE IF NOT EXISTS public.albums (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  cover_media_id TEXT REFERENCES public.media_assets(id) ON DELETE SET NULL,
  cover_url TEXT NOT NULL DEFAULT '',
  category_id TEXT REFERENCES public.categories(id) ON DELETE SET NULL,
  event_date TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.15 gallery_photos
CREATE TABLE IF NOT EXISTS public.gallery_photos (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL,
  thumbnail_url TEXT NOT NULL DEFAULT '',
  media_asset_id TEXT REFERENCES public.media_assets(id) ON DELETE SET NULL,
  event_date TEXT NOT NULL DEFAULT '',
  category_id TEXT REFERENCES public.categories(id) ON DELETE SET NULL,
  album_id TEXT REFERENCES public.albums(id) ON DELETE SET NULL,
  alt_text TEXT NOT NULL DEFAULT '',
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  parental_consent BOOLEAN NOT NULL DEFAULT TRUE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.16 gallery_videos
CREATE TABLE IF NOT EXISTS public.gallery_videos (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  source_type TEXT NOT NULL CHECK (source_type IN ('mp4', 'youtube', 'facebook', 'url')),
  video_url TEXT NOT NULL,
  embed_url TEXT NOT NULL DEFAULT '',
  thumbnail_url TEXT NOT NULL DEFAULT '',
  media_asset_id TEXT REFERENCES public.media_assets(id) ON DELETE SET NULL,
  category_id TEXT REFERENCES public.categories(id) ON DELETE SET NULL,
  event_date TEXT NOT NULL DEFAULT '',
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  parental_consent BOOLEAN NOT NULL DEFAULT TRUE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.17 articles
CREATE TABLE IF NOT EXISTS public.articles (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  cover_url TEXT NOT NULL DEFAULT '',
  excerpt TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Berita Pondok',
  author TEXT NOT NULL DEFAULT 'Tim Redaksi PQPS',
  published_date TEXT NOT NULL DEFAULT '',
  video_url TEXT NOT NULL DEFAULT '',
  seo_title TEXT NOT NULL DEFAULT '',
  meta_description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.18 announcements
CREATE TABLE IF NOT EXISTS public.announcements (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  link_url TEXT NOT NULL DEFAULT '',
  link_label TEXT NOT NULL DEFAULT '',
  active BOOLEAN NOT NULL DEFAULT TRUE,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.19 faq
CREATE TABLE IF NOT EXISTS public.faq (
  id TEXT PRIMARY KEY,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'profil' CHECK (category IN ('profil', 'pendidikan', 'biaya', 'pendaftaran')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.20 contacts
CREATE TABLE IF NOT EXISTS public.contacts (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  full_address TEXT NOT NULL,
  whatsapp_1 TEXT NOT NULL,
  whatsapp_2 TEXT NOT NULL,
  facebook_url TEXT NOT NULL DEFAULT '',
  instagram_handle TEXT NOT NULL DEFAULT '',
  youtube_channel TEXT NOT NULL DEFAULT '',
  maps_search_url TEXT NOT NULL DEFAULT '',
  maps_embed_url TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.21 admin_credentials (PRIVATE — HASHED SCRYPT PASSWORD ONLY)
CREATE TABLE IF NOT EXISTS public.admin_credentials (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  algorithm TEXT NOT NULL DEFAULT 'scrypt',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.22 admin_sessions (PRIVATE — HASHED SESSION TOKENS ONLY)
CREATE TABLE IF NOT EXISTS public.admin_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token_hash TEXT NOT NULL UNIQUE,
  ip_address TEXT NOT NULL DEFAULT '',
  user_agent TEXT NOT NULL DEFAULT '',
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.23 content_revisions (PRIVATE — VERSION HISTORY & RESTORE)
CREATE TABLE IF NOT EXISTS public.content_revisions (
  id BIGSERIAL PRIMARY KEY,
  label TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  snapshot_json JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.24 audit_logs (PRIVATE — SECURITY & ADMIN ACTIVITY TRAIL)
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id BIGSERIAL PRIMARY KEY,
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  summary TEXT NOT NULL,
  ip_address TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.25 cms_documents (Canonical visual CMS document draft & published snapshots)
CREATE TABLE IF NOT EXISTS public.cms_documents (
  doc_key TEXT PRIMARY KEY DEFAULT 'main',
  draft_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  published_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- 2. INDEXES FOR PERFORMANCE & SECURITY LOOKUPS
-- =============================================================================

CREATE INDEX IF NOT EXISTS idx_pages_status ON public.pages(status);
CREATE INDEX IF NOT EXISTS idx_page_sections_page_order ON public.page_sections(page_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_navigation_location_order ON public.navigation(location, sort_order);
CREATE INDEX IF NOT EXISTS idx_education_units_status_order ON public.education_units(status, sort_order);
CREATE INDEX IF NOT EXISTS idx_programs_status_order ON public.programs(status, sort_order);
CREATE INDEX IF NOT EXISTS idx_fees_category_order ON public.fees(category, sort_order);
CREATE INDEX IF NOT EXISTS idx_requirements_order ON public.requirements(sort_order);
CREATE INDEX IF NOT EXISTS idx_categories_order ON public.categories(sort_order);
CREATE INDEX IF NOT EXISTS idx_media_assets_visibility_created ON public.media_assets(visibility, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_albums_status_created ON public.albums(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_gallery_photos_status_cat_order ON public.gallery_photos(status, category_id, sort_order, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_gallery_videos_status_cat_order ON public.gallery_videos(status, category_id, sort_order, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_articles_status_date ON public.articles(status, published_date DESC);
CREATE INDEX IF NOT EXISTS idx_announcements_active ON public.announcements(active, status);
CREATE INDEX IF NOT EXISTS idx_faq_category_order ON public.faq(category, sort_order);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires ON public.admin_sessions(expires_at);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action_ip_created ON public.audit_logs(action, ip_address, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_content_revisions_created ON public.content_revisions(created_at DESC);

-- =============================================================================
-- 3. AUTOMATIC updated_at TRIGGERS (IDEMPOTENT)
-- =============================================================================

DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOR tbl IN
    SELECT unnest(ARRAY[
      'site_settings', 'theme_settings', 'pages', 'page_sections', 'navigation',
      'education_units', 'programs', 'fees', 'admission_settings', 'admission_applications',
      'requirements', 'categories', 'media_assets', 'albums', 'gallery_photos',
      'gallery_videos', 'articles', 'announcements', 'faq', 'contacts',
      'admin_credentials', 'admin_sessions', 'content_revisions', 'audit_logs', 'cms_documents'
    ])
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.pqps_set_updated_at();',
      tbl, tbl
    );
  END LOOP;
END
$$;

-- =============================================================================
-- 4. ROW LEVEL SECURITY (RLS) & EXPLICIT GRANTS
-- =============================================================================

DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOR tbl IN
    SELECT unnest(ARRAY[
      'site_settings', 'theme_settings', 'pages', 'page_sections', 'navigation',
      'education_units', 'programs', 'fees', 'admission_settings', 'admission_applications',
      'requirements', 'categories', 'media_assets', 'albums', 'gallery_photos',
      'gallery_videos', 'articles', 'announcements', 'faq', 'contacts',
      'admin_credentials', 'admin_sessions', 'content_revisions', 'audit_logs', 'cms_documents'
    ])
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
  END LOOP;
END
$$;

-- Explicit schema & table grants
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;

-- Public read-only SELECT grants ONLY on public-safe tables (never on admin/private tables)
REVOKE ALL ON public.admin_credentials FROM anon, authenticated;
REVOKE ALL ON public.admin_sessions FROM anon, authenticated;
REVOKE ALL ON public.audit_logs FROM anon, authenticated;
REVOKE ALL ON public.content_revisions FROM anon, authenticated;
REVOKE ALL ON public.admission_applications FROM anon, authenticated;
REVOKE ALL ON public.cms_documents FROM anon, authenticated;

GRANT SELECT ON
  public.site_settings,
  public.theme_settings,
  public.pages,
  public.page_sections,
  public.navigation,
  public.education_units,
  public.programs,
  public.fees,
  public.admission_settings,
  public.requirements,
  public.categories,
  public.media_assets,
  public.albums,
  public.gallery_photos,
  public.gallery_videos,
  public.articles,
  public.announcements,
  public.faq,
  public.contacts
TO anon, authenticated;

-- Public read-only RLS policies (strictly published rows only; all mutations via service_role backend)
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOR tbl IN
    SELECT unnest(ARRAY[
      'site_settings', 'theme_settings', 'pages', 'page_sections', 'navigation',
      'education_units', 'programs', 'fees', 'admission_settings', 'requirements',
      'categories', 'albums', 'gallery_photos', 'gallery_videos', 'articles',
      'announcements', 'faq', 'contacts'
    ])
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS "public_read_published_%I" ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY "public_read_published_%I" ON public.%I FOR SELECT TO anon, authenticated USING (status = ''published'');',
      tbl, tbl
    );
  END LOOP;
END
$$;

-- Media assets public read policy: ONLY published AND visibility = 'public'
DROP POLICY IF EXISTS "public_read_public_media_assets" ON public.media_assets;
CREATE POLICY "public_read_public_media_assets"
  ON public.media_assets
  FOR SELECT
  TO anon, authenticated
  USING (status = 'published' AND visibility = 'public');

-- =============================================================================
-- 5. SUPABASE STORAGE BUCKETS & POLICIES
-- =============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'pqps-public-media',
  'pqps-public-media',
  TRUE,
  52428800,
  ARRAY['image/webp', 'image/jpeg', 'image/png', 'video/mp4']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'pqps-private-media',
  'pqps-private-media',
  FALSE,
  20971520,
  ARRAY['image/webp', 'image/jpeg', 'image/png', 'application/pdf']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public can ONLY read objects in pqps-public-media; all upload/edit/delete & private reads via backend service_role
DROP POLICY IF EXISTS "pqps_public_media_select" ON storage.objects;
CREATE POLICY "pqps_public_media_select"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'pqps-public-media');

-- =============================================================================
-- 6. IDEMPOTENT INITIAL SEED DATA (VERIFIED PQPS OFFICIAL CONTENT ONLY)
-- =============================================================================

-- 6.1 site_settings
INSERT INTO public.site_settings (
  id, institution_name, abbreviation, official_motto, academic_year, logo_url, status
) VALUES (
  1,
  'PONDOK QUR’AN PARA SAHABAT',
  'PQPS',
  'Mencintai Allah dan Rasul Sekokoh Para Sahabat',
  '2027/2028',
  '/assets/aistudio/Pondok_Putih_18d1871d.jpeg',
  'published'
)
ON CONFLICT (id) DO NOTHING;

-- 6.2 theme_settings
INSERT INTO public.theme_settings (id, preset, status)
VALUES (1, 'emerald-cinematic', 'published')
ON CONFLICT (id) DO NOTHING;

-- 6.3 contacts
INSERT INTO public.contacts (
  id, full_address, whatsapp_1, whatsapp_2, facebook_url, instagram_handle, youtube_channel, maps_search_url, status
) VALUES (
  1,
  'RT 001 Desa Pelayangan, Kecamatan Muara Tembesi, Kabupaten Batang Hari, Provinsi Jambi, Indonesia.',
  '0853-6407-1134',
  '0822-9916-5290',
  'https://www.facebook.com/pondokquranparasahabat/',
  '@pondokquranparasahabat',
  'parasahabat tv',
  'https://www.google.com/maps/search/?api=1&query=Pondok+Quran+Para+Sahabat+Desa+Pelayangan+Muara+Tembesi+Batang+Hari+Jambi',
  'published'
)
ON CONFLICT (id) DO NOTHING;

-- 6.4 admission_settings
INSERT INTO public.admission_settings (
  id, academic_year, status_label, is_open, registration_fee,
  initial_fee_normal, early_discount_amount, initial_fee_discounted,
  early_discount_label, settlement_deadline, monthly_spp, monthly_meals,
  monthly_total, laundry_label, drinking_water_benefit, unit_scope_notice, status
) VALUES (
  1,
  '2027/2028',
  'Pendaftaran Dibuka',
  TRUE,
  0,
  6500000,
  500000,
  6000000,
  'Potongan pelunasan sebelum bulan Februari',
  'Batas akhir pelunasan bulan Juni',
  345000,
  650000,
  995000,
  'Opsional',
  'Gratis air minum sampai tamat.',
  'Skema biaya di bawah ini bersumber dari brosur resmi PQPS Tahun Pelajaran 2027/2028 dan memerlukan konfirmasi cakupan jenjang/unit (khususnya antara program asrama dan nonasrama) kepada admin pendaftaran sebelum melakukan pembayaran.',
  'published'
)
ON CONFLICT (id) DO NOTHING;

-- 6.5 fees
INSERT INTO public.fees (id, academic_year, title, category, amount, amount_label, notes, sort_order, status) VALUES
  ('fee-pendaftaran', '2027/2028', 'Biaya Pendaftaran', 'pendaftaran', 0, 'Rp0 (Gratis)', 'Tercantum pada brosur resmi TP 2027/2028.', 1, 'published'),
  ('fee-awal-normal', '2027/2028', 'Biaya Awal Masuk Santri Baru', 'awal', 6500000, 'Rp6.500.000', 'Batas akhir pelunasan bulan Juni.', 2, 'published'),
  ('fee-potongan-feb', '2027/2028', 'Potongan Pelunasan Sebelum Februari', 'potongan', 500000, 'Potongan Rp500.000 (menjadi Rp6.000.000)', 'Berlaku untuk pelunasan sebelum bulan Februari.', 3, 'published'),
  ('fee-spp-bulanan', '2027/2028', 'SPP Bulanan', 'bulanan', 345000, 'Rp345.000 / bulan', 'Komponen biaya bulanan santri asrama.', 4, 'published'),
  ('fee-makan-bulanan', '2027/2028', 'Biaya Makan Bulanan', 'bulanan', 650000, 'Rp650.000 / bulan', 'Total bulanan tanpa laundry Rp995.000; laundry opsional.', 5, 'published'),
  ('fee-air-minum', '2027/2028', 'Air Minum Santri', 'fasilitas', 0, 'Gratis sampai tamat', 'Gratis air minum sampai tamat.', 6, 'published')
ON CONFLICT (id) DO NOTHING;

-- 6.6 requirements
INSERT INTO public.requirements (id, label, detail, category, note, sort_order, status) VALUES
  ('formulir', 'Mengisi formulir pendaftaran', 'Formulir resmi pendaftaran santri baru PQPS Tahun Pelajaran 2027/2028.', 'utama', '', 1, 'published'),
  ('kk', 'Fotokopi Kartu Keluarga (2 rangkap)', 'Disiapkan dalam bentuk salinan cetak untuk diserahkan saat verifikasi resmi.', 'utama', '', 2, 'published'),
  ('ktp', 'Fotokopi KTP Orang Tua (2 rangkap)', 'Salinan KTP ayah dan ibu atau wali resmi calon santri.', 'utama', '', 3, 'published'),
  ('akta', 'Fotokopi Akta Kelahiran (2 rangkap)', 'Salinan akta kelahiran calon santri.', 'utama', '', 4, 'published'),
  ('ijazah', 'Fotokopi Ijazah Terakhir (2 rangkap)', 'Menyesuaikan jenjang pendidikan yang dituju (apabila telah lulus jenjang sebelumnya).', 'utama', '', 5, 'published'),
  ('pasfoto', 'Pasfoto ukuran 3 × 4', 'Pasfoto terbaru calon santri yang rapi dan sopan.', 'utama', '', 6, 'published'),
  ('surat-pindah', 'Surat pindah (khusus bagi santri pindahan)', 'Hanya diperlukan apabila calon santri merupakan pindahan dari sekolah/pondok sebelumnya.', 'kondisional', 'Kondisional — khusus pindahan', 7, 'published'),
  ('kartu-bantuan', 'Fotokopi kartu KIP / KIS / PKH / PIP', 'Disiapkan bagi calon santri yang memiliki kartu tersebut; konfirmasikan ketentuannya kepada admin.', 'kondisional', 'Bagi yang memiliki / konfirmasi admin', 8, 'published')
ON CONFLICT (id) DO NOTHING;

-- 6.7 navigation (Header)
INSERT INTO public.navigation (id, location, label, path, sort_order, visible, status) VALUES
  ('nav-home', 'header', 'Beranda', '/', 1, TRUE, 'published'),
  ('nav-tentang', 'header', 'Tentang Kami', '/tentang', 2, TRUE, 'published'),
  ('nav-pendidikan', 'header', 'Pendidikan', '/pendidikan', 3, TRUE, 'published'),
  ('nav-program', 'header', 'Program', '/program', 4, TRUE, 'published'),
  ('nav-kehidupan', 'header', 'Kehidupan Santri', '/kehidupan-santri', 5, TRUE, 'published'),
  ('nav-galeri', 'header', 'Galeri', '/galeri', 6, TRUE, 'published'),
  ('nav-ppdb', 'header', 'PPDB', '/ppdb', 7, TRUE, 'published'),
  ('nav-kontak', 'header', 'Hubungi Kami', '/hubungi-kami', 8, TRUE, 'published')
ON CONFLICT (id) DO NOTHING;

-- 6.8 education_units
INSERT INTO public.education_units (id, slug, code, name, short_title, level, mode, summary, sort_order, status) VALUES
  ('unit-sd-asrama', 'sd-asrama', '01', 'SD Asrama', 'Sekolah Dasar Berasrama', 'SD', 'Asrama', 'Jenjang pendidikan dasar dengan pendampingan kehidupan asrama untuk menanamkan adab, kecintaan Al-Qur’an, dan kemandirian sejak dini.', 1, 'published'),
  ('unit-sd-non-asrama', 'sd-non-asrama', '02', 'SD Nonasrama', 'Sekolah Dasar Nonasrama', 'SD', 'Nonasrama', 'Jenjang pendidikan dasar pulang-pergi bagi keluarga di sekitar Muara Tembesi yang menginginkan pembinaan adab dan Al-Qur’an tanpa bermukim di asrama.', 2, 'published'),
  ('unit-smp', 'smp', '03', 'SMP', 'Sekolah Menengah Pertama', 'SMP', 'Asrama / Konfirmasi Admin', 'Jenjang menengah pertama untuk memperkuat fondasi keilmuan Islam, hafalan Al-Qur’an, bahasa Arab aktif, dan pembentukan karakter remaja.', 3, 'published'),
  ('unit-sma-asrama', 'sma-asrama', '04', 'SMA Asrama', 'Sekolah Menengah Atas Berasrama', 'SMA', 'Asrama', 'Jenjang menengah atas berasrama yang memperdalam keilmuan Al-Qur’an, matan tajwid, hadis, fikih, jiwa pendidik, serta kesiapan mengabdi.', 4, 'published')
ON CONFLICT (id) DO NOTHING;

-- 6.9 programs
INSERT INTO public.programs (id, slug, name, category, short_summary, sort_order, status) VALUES
  ('prog-tahsin', 'tahsin-al-quran', 'Tahsin Al-Qur’an', 'quran-keilmuan', 'Pembinaan bacaan Al-Qur’an yang tartil dan sesuai kaidah tajwid menggunakan Metode El Mahbub dan kitab tajwid.', 1, 'published'),
  ('prog-tahfizh', 'tahfizhul-quran', 'Tahfizhul Qur’an', 'quran-keilmuan', 'Pembinaan hafalan Al-Qur’an bertahap sejak Juz 30 hingga target 30 Juz mutqin pada jalur pendidikan enam tahun.', 2, 'published'),
  ('prog-bahasa-arab', 'bahasa-arab', 'Bahasa Arab', 'quran-keilmuan', 'Pembiasaan bahasa Arab sehari-hari hingga kemampuan bercerita, mengarang, dan mengajarkan bahasa Arab.', 3, 'published'),
  ('prog-adab', 'adab-dan-akhlak', 'Adab dan Akhlak', 'quran-keilmuan', 'Fondasi utama pendidikan PQPS dalam pembinaan adab terhadap Allah, Rasul, orang tua, guru, dan sesama.', 4, 'published'),
  ('prog-kitab', 'kitab-kuning', 'Kitab Kuning & Keilmuan Islam', 'quran-keilmuan', 'Kajian akidah dasar, fikih ibadah dan muamalah, matan tajwid, hadis, serta kemampuan membaca kitab kuning dasar.', 5, 'published'),
  ('prog-kemandirian', 'kemandirian-dan-life-skills', 'Kemandirian & Life Skills', 'masa-depan-pengembangan', 'Pembinaan kemandirian harian, kedisiplinan, kepemimpinan, penyelenggaraan jenazah, dan pengabdian.', 6, 'published'),
  ('prog-robotik-steam', 'robotik-dan-steam', 'Robotik dan STEAM', 'masa-depan-pengembangan', 'Pembelajaran robotik, logika komputasional, sains, teknologi, teknik, seni, dan matematika bagi generasi Qur’ani.', 7, 'published'),
  ('prog-pengembangan-diri', 'pengembangan-diri-santri', 'Pengembangan Diri Santri', 'masa-depan-pengembangan', 'Pendampingan bakat, minat, komunikasi, kepemimpinan, dan kreativitas santri secara terarah.', 8, 'published'),
  ('prog-rihlah-santri', 'rihlah-santri', 'Rihlah Santri', 'masa-depan-pengembangan', 'Kegiatan rihlah edukatif dan penyegaran santri secara berkala setiap 1–2 bulan sekali.', 9, 'published')
ON CONFLICT (id) DO NOTHING;

-- 6.10 categories (15 Official Gallery Categories)
INSERT INTO public.categories (id, name, slug, sort_order, status) VALUES
  ('cat-tahsin', 'Tahsin Al-Qur’an', 'tahsin-al-quran', 1, 'published'),
  ('cat-tahfizh', 'Tahfizhul Qur’an', 'tahfizhul-quran', 2, 'published'),
  ('cat-bahasa-arab', 'Bahasa Arab', 'bahasa-arab', 3, 'published'),
  ('cat-robotik-steam', 'Robotik & STEAM', 'robotik-steam', 4, 'published'),
  ('cat-pengembangan-diri', 'Pengembangan Diri', 'pengembangan-diri', 5, 'published'),
  ('cat-rihlah', 'Rihlah Santri', 'rihlah-santri', 6, 'published'),
  ('cat-asrama', 'Kehidupan Asrama', 'kehidupan-asrama', 7, 'published'),
  ('cat-ramah-anak', 'Pesantren Ramah Anak', 'pesantren-ramah-anak', 8, 'published'),
  ('cat-kegiatan-santri', 'Kegiatan Santri', 'kegiatan-santri', 9, 'published'),
  ('cat-prestasi', 'Prestasi', 'prestasi', 10, 'published'),
  ('cat-fasilitas', 'Fasilitas', 'fasilitas', 11, 'published'),
  ('cat-wisuda', 'Wisuda / Haflah', 'wisuda-haflah', 12, 'published'),
  ('cat-acara-pondok', 'Acara Pondok', 'acara-pondok', 13, 'published'),
  ('cat-ppdb', 'PPDB', 'ppdb', 14, 'published'),
  ('cat-lainnya', 'Lainnya', 'lainnya', 15, 'published')
ON CONFLICT (id) DO NOTHING;

-- 6.11 faq (Verified Institutional FAQs)
INSERT INTO public.faq (id, question, answer, category, sort_order, status) VALUES
  ('faq-jenjang', 'Jenjang pendidikan apa saja yang tersedia di PQPS?', 'Pondok Qur’an Para Sahabat membuka pendaftaran Tahun Pelajaran 2027/2028 untuk empat unit pendidikan: SD Asrama, SD Nonasrama, SMP, dan SMA Asrama.', 'pendidikan', 1, 'published'),
  ('faq-biaya-awal', 'Berapa biaya awal dan biaya bulanan santri baru TP 2027/2028?', 'Berdasarkan brosur resmi TP 2027/2028, biaya pendaftaran Rp0, biaya awal Rp6.500.000 (potongan Rp500.000 menjadi Rp6.000.000 bagi pelunasan sebelum bulan Februari; batas akhir pelunasan bulan Juni), serta biaya bulanan Rp995.000 (SPP Rp345.000 + makan Rp650.000; laundry opsional) dan gratis air minum sampai tamat. Silakan konfirmasikan cakupan unit asrama/nonasrama kepada admin pendaftaran.', 'biaya', 2, 'published'),
  ('faq-kemusyrifan', 'Bagaimana pendampingan asrama dan komunikasi dengan orang tua?', 'Santri asrama didampingi oleh musyrif dan musyrifah selama 24 jam penuh. Orang tua juga terhubung melalui Grup WhatsApp Wali Santri resmi untuk mendapatkan informasi perkembangan kegiatan dan pengumuman pondok.', 'profil', 3, 'published'),
  ('faq-ramah-anak', 'Bagaimana komitmen PQPS terhadap pesantren ramah anak dan pencegahan bullying?', 'PQPS berkomitmen menghadirkan lingkungan pesantren ramah anak yang aman, penuh keteladanan, dan menolak segala bentuk perundungan (bullying) dengan pengawasan aktif musyrif dan musyrifah.', 'profil', 4, 'published'),
  ('faq-steam-rihlah', 'Apakah ada program teknologi dan kegiatan penyegaran santri?', 'Ya. Selain tahsin, tahfizhul Qur’an, bahasa Arab, dan adab, PQPS menghadirkan pembelajaran Robotik dan STEAM, Program Pengembangan Diri Santri, serta Program Rihlah Santri setiap 1–2 bulan sekali.', 'pendidikan', 5, 'published'),
  ('faq-daftar', 'Bagaimana cara mendaftar ke Pondok Qur’an Para Sahabat?', 'Calon wali santri dapat mengisi formulir PPDB online melalui halaman PPDB pada website ini atau menghubungi langsung Admin Pendaftaran PQPS di 0853-6407-1134 / 0822-9916-5290.', 'pendaftaran', 6, 'published')
ON CONFLICT (id) DO NOTHING;

-- 6.12 pages (Core institutional pages registry)
INSERT INTO public.pages (id, slug, title, subtitle, eyebrow, status) VALUES
  ('page-home', 'beranda', 'Beranda PQPS', 'Mencintai Allah dan Rasul Sekokoh Para Sahabat', 'Pondok Qur’an Para Sahabat', 'published'),
  ('page-tentang', 'tentang', 'Tentang Pondok Qur’an Para Sahabat', 'Mengenal profil, filosofi pendidikan, dan sambutan pimpinan PQPS.', 'Tentang PQPS', 'published'),
  ('page-pendidikan', 'pendidikan', 'Unit Pendidikan PQPS', 'Jenjang SD Asrama, SD Nonasrama, SMP, dan SMA Asrama.', 'Unit Pendidikan', 'published'),
  ('page-program', 'program', 'Program Unggulan PQPS', 'Pembinaan Qur’ani, Keilmuan Islam, Robotik & STEAM, Pengembangan Diri, dan Rihlah Santri.', 'Program Unggulan', 'published'),
  ('page-galeri', 'galeri', 'Galeri Foto & Video PQPS', 'Dokumentasi resmi kegiatan santri Pondok Qur’an Para Sahabat.', 'Galeri Resmi', 'published'),
  ('page-ppdb', 'ppdb', 'PPDB Tahun Pelajaran 2027/2028', 'Informasi biaya transparan, persyaratan berkas, dan pendaftaran santri baru.', 'Penerimaan Santri Baru', 'published')
ON CONFLICT (id) DO NOTHING;

-- =============================================================================
-- SETUP COMPLETE — READY FOR PQPS SMART CMS V2.1
-- =============================================================================
