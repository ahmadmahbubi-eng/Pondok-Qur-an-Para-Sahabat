import type { NavItem } from '../config/siteConfig.js';
import type { EducationUnit } from '../data/educationUnits.js';
import type { SignatureProgram } from '../data/programs.js';
import type { FaqItem } from '../data/faq.js';
import type { BrochurePageItem } from '../data/media.js';

export type ThemePresetId = 'emerald-cinematic' | 'forest-green' | 'modern-white' | 'custom';

export interface ThemeSettings {
  preset: ThemePresetId;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  headingColor: string;
  buttonBgColor: string;
  buttonTextColor: string;
  headerBgColor: string;
  footerBgColor: string;
  headingFont: 'Plus Jakarta Sans' | 'Cormorant Garamond' | 'Manrope' | 'Outfit';
  bodyFont: 'Plus Jakarta Sans' | 'Manrope' | 'DM Sans';
  baseFontSize: number; // 14 - 18
  headingWeight: 700 | 800;
  borderRadius: number; // 0 - 16 px
  sectionSpacing: 'compact' | 'normal' | 'spacious';
  ornamentIntensity: number; // 0 - 100
  animationsEnabled: boolean;
  backgroundPattern: 'arches' | 'subtle' | 'none';
}

export interface SiteSettings {
  institutionName: string;
  institutionTitleCase: string;
  abbreviation: string;
  officialMotto: string;
  officialMottoLine1: string;
  officialMottoLine2: string;
  philosophyLine1: string;
  philosophyLine2: string;
  academicYear: string;
  logoLightBgUrl: string;
  logoDarkBgUrl: string;
  announcementBarEnabled: boolean;
  announcementBarText: string;
  announcementBarCtaLabel: string;
  announcementBarCtaTo: string;
  footerSummary: string;
  seoDefaultTitle: string;
  seoDefaultDescription: string;
}

export interface HeroSettings {
  visible: boolean;
  eyebrowText: string;
  titleLine1: string;
  titleLine2: string;
  motto: string;
  subtitle: string;
  description: string;
  backgroundPhotoUrl: string;
  backgroundVideoUrl: string;
  overlayEnabled: boolean;
  overlayColor: string;
  overlayOpacity: number; // 0 - 100
  photoPosition: 'center' | 'top' | 'bottom';
  textAlign: 'left' | 'center';
  primaryCtaLabel: string;
  primaryCtaLink: string;
  secondaryCtaLabel: string;
  secondaryCtaLink: string;
}

export interface ProfileSettings {
  eyebrow: string;
  headlineLine1: string;
  headlineLine2: string;
  paragraphs: string[];
  historyEnabled: boolean;
  historyText: string;
  visionEnabled: boolean;
  visionText: string;
  missionItems: string[];
  branchesNote: string;
}

export interface LeadershipSettings {
  visible: boolean;
  eyebrow: string;
  headlineLine1: string;
  headlineLine2: string;
  opening: string;
  paragraphs: string[];
  leaderName: string;
  leaderRole: string;
}

export interface KemusyrifanSettings {
  eyebrow: string;
  headline: string;
  summary: string;
  pillars: { title: string; description: string }[];
  antiBullyingCommitment: string;
}

export interface ParentCommunicationSettings {
  eyebrow: string;
  headline: string;
  summary: string;
  principles: string[];
  privacyNote: string;
}

export interface AdmissionSettings {
  academicYear: string;
  statusLabel: string;
  registrationFee: number;
  initialFeeNormal: number;
  earlyBirdDiscount: number;
  earlyBirdRule: string;
  paymentDeadline: string;
  monthlySpp: number;
  monthlyMeal: number;
  laundryLabel: string;
  monthlyTotal: number;
  drinkingWaterBenefit: string;
  unitScopeNote: string;
  requirements: { id: string; group: string; label: string; note?: string; required: boolean }[];
}

export interface ContactSettings {
  fullAddress: string;
  district: string;
  regency: string;
  province: string;
  mapsUrl: string;
  whatsappAdmins: { id: string; label: string; displayPhone: string; waNumber: string }[];
  facebookHandle: string;
  facebookUrl: string;
  instagramHandle: string;
  instagramUrl: string;
  youtubeHandle: string;
  youtubeUrl: string;
}

export interface GalleryCategory {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
}

export interface GalleryAlbum {
  id: string;
  title: string;
  slug: string;
  description: string;
  coverMediaId?: string;
  coverUrl?: string;
  categoryId: string;
  eventDate: string;
  status: 'draft' | 'published';
  createdAt: string;
}

export interface GalleryPhoto {
  id: string;
  title: string;
  slug: string;
  description: string;
  imageUrl: string;
  thumbnailUrl: string;
  mediaAssetId?: string;
  eventDate: string;
  categoryId: string;
  albumId?: string;
  altText: string;
  featured: boolean;
  sortOrder: number;
  parentalConsent: boolean;
  status: 'draft' | 'published';
  createdAt: string;
  updatedAt: string;
}

export interface GalleryVideo {
  id: string;
  title: string;
  slug: string;
  description: string;
  sourceType: 'mp4' | 'youtube' | 'facebook' | 'url';
  videoUrl: string;
  embedUrl?: string;
  thumbnailUrl: string;
  mediaAssetId?: string;
  categoryId: string;
  eventDate: string;
  featured: boolean;
  parentalConsent: boolean;
  status: 'draft' | 'published';
  createdAt: string;
  updatedAt: string;
}

export interface MediaAssetRecord {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  mediaType: 'image' | 'video';
  sizeBytes: number;
  width?: number;
  height?: number;
  url: string;
  altText: string;
  title: string;
  createdAt: string;
}

export interface CmsArticle {
  id: string;
  title: string;
  slug: string;
  coverUrl: string;
  excerpt: string;
  body: string;
  category: string;
  author: string;
  publishedDate: string;
  videoUrl?: string;
  seoTitle: string;
  metaDescription: string;
  status: 'draft' | 'published';
  updatedAt: string;
}

export interface CmsAnnouncement {
  id: string;
  title: string;
  summary: string;
  linkTo: string;
  dateLabel: string;
  status: 'draft' | 'published';
  updatedAt: string;
}

export type PageSectionType =
  | 'hero'
  | 'rich-text'
  | 'photo-text'
  | 'video'
  | 'gallery'
  | 'timeline'
  | 'programs'
  | 'pricing'
  | 'faq'
  | 'stats'
  | 'quote'
  | 'announcement'
  | 'cta'
  | 'contact'
  | 'maps'
  | 'divider';

export interface CustomPageSection {
  id: string;
  type: PageSectionType;
  visible: boolean;
  background: 'soft-white' | 'white' | 'emerald' | 'deep-forest';
  layout: 'default' | 'split' | 'centered';
  title: string;
  subtitle: string;
  body: string;
  imageUrl?: string;
  videoUrl?: string;
  ctaLabel?: string;
  ctaLink?: string;
  quoteAuthor?: string;
  sortOrder: number;
}

export interface CmsCustomPage {
  id: string;
  title: string;
  slug: string;
  seoTitle: string;
  metaDescription: string;
  status: 'draft' | 'published';
  sections: CustomPageSection[];
  updatedAt: string;
}

export interface HomeSectionOrderItem {
  id:
    | 'hero'
    | 'about-pillars'
    | 'education-units'
    | 'six-year-journey'
    | 'programs-beyond'
    | 'future-generation'
    | 'holistic-growth'
    | 'leadership-facilities'
    | 'fees-requirements'
    | 'faq-cta';
  label: string;
  visible: boolean;
}

export interface CmsDocumentPayload {
  site: SiteSettings;
  theme: ThemeSettings;
  hero: HeroSettings;
  profile: ProfileSettings;
  leadership: LeadershipSettings;
  kemusyrifan: KemusyrifanSettings;
  parentCommunication: ParentCommunicationSettings;
  childFriendly: {
    eyebrow: string;
    headline: string;
    leadQuote: string;
    introParagraphs: string[];
    certificationNote: string;
    pillars: {
      number: string;
      title: string;
      description: string;
      tag: string;
      linkTo?: string;
    }[];
  };
  futureGeneration: {
    eyebrow: string;
    headlineLine1: string;
    headlineLine2: string;
    subheadline: string;
    paragraphs: string[];
    roboticsTitle: string;
    roboticsNarrative: string;
    roboticsObjectives: string[];
    steamTitle: string;
    steamNarrative: string;
    personalDevEyebrow: string;
    personalDevHeadline: string;
    personalDevParagraphs: string[];
    personalDevQuote: string;
    personalDevFocusAreas: string[];
    rihlahEyebrow: string;
    rihlahHeadline: string;
    rihlahFrequency: string;
    rihlahLabel: string;
    rihlahParagraphs: string[];
    rihlahObjectives: string[];
    rihlahQuote: string;
  };
  navigation: NavItem[];
  footerNavigation: { label: string; to: string; enabled: boolean }[];
  educationUnits: EducationUnit[];
  programs: SignatureProgram[];
  admission: AdmissionSettings;
  faqs: FaqItem[];
  contacts: ContactSettings;
  brochures: BrochurePageItem[];
  announcements: CmsAnnouncement[];
  homeSectionOrder: HomeSectionOrderItem[];
  customPages: CmsCustomPage[];
  homeCustomSections: CustomPageSection[];
  updatedAt: string;
}

export interface CmsPublicBundle {
  cms: CmsDocumentPayload;
  galleryCategories: GalleryCategory[];
  galleryAlbums: GalleryAlbum[];
  photos: GalleryPhoto[];
  videos: GalleryVideo[];
  articles: CmsArticle[];
  isDraftPreview?: boolean;
}

export interface CmsRevisionSummary {
  id: number;
  label: string;
  status: 'draft' | 'published';
  createdAt: string;
}

export interface AuditLogEntry {
  id: number;
  action: string;
  target: string;
  detail: string;
  ipAddress: string;
  createdAt: string;
}
