/**
 * PQPS SMART CMS — Modular Architecture & Domain Contracts
 * Prepared for future full-stack backend integration with real authentication,
 * role-based access control (RBAC), server-side validation, and audit logging.
 * Never exposed as a public or mock-authenticated dashboard in V1.0.
 */

export type PublicationStatus = 'draft' | 'published' | 'hidden';

export type CmsOperation =
  | 'create'
  | 'read'
  | 'update'
  | 'delete'
  | 'draft'
  | 'publish'
  | 'hide'
  | 'reorder'
  | 'preview';

export interface BaseCmsEntity {
  id: string;
  status: PublicationStatus;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  updatedBy?: string;
}

export type CmsModuleKey =
  | 'dashboard_overview'
  | 'website_settings'
  | 'homepage_management'
  | 'education_management'
  | 'admission_management'
  | 'media_management'
  | 'news_management'
  | 'profile_management'
  | 'financial_information'
  | 'faq_management'
  | 'testimonial_management'
  | 'seo_management'
  | 'user_management'
  | 'role_permission_management'
  | 'section_visibility_management';

export interface CmsModuleDefinition {
  key: CmsModuleKey;
  code: string;
  title: string;
  capabilities: CmsOperation[];
  requiresAdminAuth: true;
}

export const PQPS_CMS_MODULES: CmsModuleDefinition[] = [
  {
    key: 'dashboard_overview',
    code: '01',
    title: 'Dashboard Overview',
    capabilities: ['read'],
    requiresAdminAuth: true,
  },
  {
    key: 'website_settings',
    code: '02',
    title: 'Website Settings',
    capabilities: ['read', 'update', 'preview'],
    requiresAdminAuth: true,
  },
  {
    key: 'homepage_management',
    code: '03',
    title: 'Homepage Management',
    capabilities: ['read', 'update', 'draft', 'publish', 'hide', 'reorder', 'preview'],
    requiresAdminAuth: true,
  },
  {
    key: 'education_management',
    code: '04',
    title: 'Education Management',
    capabilities: ['create', 'read', 'update', 'delete', 'draft', 'publish', 'hide', 'reorder', 'preview'],
    requiresAdminAuth: true,
  },
  {
    key: 'admission_management',
    code: '05',
    title: 'Admission Management',
    capabilities: ['create', 'read', 'update', 'delete', 'draft', 'publish', 'hide', 'preview'],
    requiresAdminAuth: true,
  },
  {
    key: 'media_management',
    code: '06',
    title: 'Media Management',
    capabilities: ['create', 'read', 'update', 'delete', 'draft', 'publish', 'hide', 'reorder', 'preview'],
    requiresAdminAuth: true,
  },
  {
    key: 'news_management',
    code: '07',
    title: 'News Management',
    capabilities: ['create', 'read', 'update', 'delete', 'draft', 'publish', 'hide', 'preview'],
    requiresAdminAuth: true,
  },
  {
    key: 'profile_management',
    code: '08',
    title: 'Profile Management',
    capabilities: ['create', 'read', 'update', 'delete', 'draft', 'publish', 'hide', 'reorder', 'preview'],
    requiresAdminAuth: true,
  },
  {
    key: 'financial_information',
    code: '09',
    title: 'Financial Information',
    capabilities: ['create', 'read', 'update', 'delete', 'draft', 'publish', 'hide', 'preview'],
    requiresAdminAuth: true,
  },
  {
    key: 'faq_management',
    code: '10',
    title: 'FAQ Management',
    capabilities: ['create', 'read', 'update', 'delete', 'draft', 'publish', 'hide', 'reorder', 'preview'],
    requiresAdminAuth: true,
  },
  {
    key: 'testimonial_management',
    code: '11',
    title: 'Testimonial Management',
    capabilities: ['create', 'read', 'update', 'delete', 'draft', 'publish', 'hide', 'reorder', 'preview'],
    requiresAdminAuth: true,
  },
  {
    key: 'seo_management',
    code: '12',
    title: 'SEO Management',
    capabilities: ['read', 'update', 'preview'],
    requiresAdminAuth: true,
  },
  {
    key: 'user_management',
    code: '13',
    title: 'User Management',
    capabilities: ['create', 'read', 'update', 'delete'],
    requiresAdminAuth: true,
  },
  {
    key: 'role_permission_management',
    code: '14',
    title: 'Role and Permission Management',
    capabilities: ['create', 'read', 'update', 'delete'],
    requiresAdminAuth: true,
  },
  {
    key: 'section_visibility_management',
    code: '15',
    title: 'Section Visibility Management',
    capabilities: ['read', 'update', 'hide', 'publish', 'reorder', 'preview'],
    requiresAdminAuth: true,
  },
];

export type EcosystemAppKey =
  | 'pqps_smart_ppdb'
  | 'pqps_smart_academic'
  | 'pqps_smart_tahfizh'
  | 'pqps_smart_finance'
  | 'pqps_smart_attendance'
  | 'pqps_smart_dormitory'
  | 'pqps_smart_teacher'
  | 'pqps_smart_parent_portal'
  | 'pqps_smart_leadership_dashboard'
  | 'pqps_ai_assistant'
  | 'pqps_digital_library'
  | 'pqps_media_center';

export interface EcosystemModuleBlueprint {
  key: EcosystemAppKey;
  name: string;
  routeBase: string;
  publicEnabled: boolean;
  phase: 'v1_foundation' | 'future_integration';
}

export const FUTURE_PQPS_ECOSYSTEM: EcosystemModuleBlueprint[] = [
  { key: 'pqps_smart_ppdb', name: 'PQPS Smart PPDB', routeBase: '/ppdb', publicEnabled: true, phase: 'v1_foundation' },
  { key: 'pqps_smart_academic', name: 'PQPS Smart Academic', routeBase: '/app/academic', publicEnabled: false, phase: 'future_integration' },
  { key: 'pqps_smart_tahfizh', name: 'PQPS Smart Tahfizh', routeBase: '/app/tahfizh', publicEnabled: false, phase: 'future_integration' },
  { key: 'pqps_smart_finance', name: 'PQPS Smart Finance', routeBase: '/app/finance', publicEnabled: false, phase: 'future_integration' },
  { key: 'pqps_smart_attendance', name: 'PQPS Smart Attendance', routeBase: '/app/attendance', publicEnabled: false, phase: 'future_integration' },
  { key: 'pqps_smart_dormitory', name: 'PQPS Smart Dormitory', routeBase: '/app/dormitory', publicEnabled: false, phase: 'future_integration' },
  { key: 'pqps_smart_teacher', name: 'PQPS Smart Teacher', routeBase: '/app/teacher', publicEnabled: false, phase: 'future_integration' },
  { key: 'pqps_smart_parent_portal', name: 'PQPS Smart Parent Portal', routeBase: '/app/parent', publicEnabled: false, phase: 'future_integration' },
  { key: 'pqps_smart_leadership_dashboard', name: 'PQPS Smart Leadership Dashboard', routeBase: '/app/leadership', publicEnabled: false, phase: 'future_integration' },
  { key: 'pqps_ai_assistant', name: 'PQPS AI Assistant', routeBase: '/app/assistant', publicEnabled: false, phase: 'future_integration' },
  { key: 'pqps_digital_library', name: 'PQPS Digital Library', routeBase: '/app/library', publicEnabled: false, phase: 'future_integration' },
  { key: 'pqps_media_center', name: 'PQPS Media Center', routeBase: '/media', publicEnabled: false, phase: 'future_integration' },
];
