export type AdminRole = 'super_admin' | 'editor';

export interface AdminUser {
  id: number;
  email: string;
  name: string;
  role: AdminRole | string;
  totpEnabled: boolean;
  lastLoginAt: string | null;
  created_at?: string;
}

export interface AdminAccessConfig {
  saHoldDurationMs: number;
  keyboardShortcutEnabled: boolean;
  keyboardShortcut: string;
  directUrlPath: string;
  sessionTimeoutHours?: number;
}

export interface AuthStatusResponse {
  initialized: boolean;
  authenticated: boolean;
  user: AdminUser | null;
  accessConfig: AdminAccessConfig;
}

export interface ProfilePillar {
  index: string;
  title: string;
  description: string;
}

export interface ProfileSettings {
  fullName: string;
  initials: string;
  headline: string;
  roleRotation: string[];
  educationSummary: string;
  college: string;
  professionalIdentity: string[];
  heroIntro: string;
  aboutTitle: string;
  aboutQuote: string;
  aboutBioPrimary: string;
  aboutBioSecondary: string;
  aboutHandwriting: string;
  interests: string[];
  heroImage: string;
  heroImageOriginal?: string;
  heroImagePosition?: string;
  heroImageAlt: string;
  syncProfileImageEverywhere?: boolean;
  showNavAvatar?: boolean;
  polaroidImage: string;
  polaroidCaption: string;
  heroSticker: string;
  languagesMetricCount: number;
  focusAreasMetricCount: number;
  pillars: ProfilePillar[];
}

export interface ContactSettings {
  heading: string;
  subtitle: string;
  email: string;
  resumeUrl: string;
  contactFormEnabled: boolean;
  formNote: string;
}

export interface CustomFontItem {
  name: string;
  url: string;
  format?: string;
}

export interface TypographySettings {
  preset: string;
  headingFont: string;
  bodyFont: string;
  handFont: string;
  baseFontSizePx: number;
  headingWeight: number;
  bodyWeight: number;
  letterSpacingEm: number;
  lineHeight: number;
  textAlign: 'left' | 'center' | 'right';
  headingColor: string;
  bodyColor: string;
  accentColor: string;
  mobileScale: number;
  customFonts: CustomFontItem[];
}

export interface AppearanceSettings {
  lightBg: string;
  darkBg: string;
  charcoalSurface: string;
  graphiteBorder: string;
  crimsonPrimary: string;
  arcticText: string;
  cardRadiusPx: number;
  shadowStrength: number;
  glowIntensity: number;
  buttonStyle: 'solid' | 'outline' | 'angular';
  sectionSpacingPx: number;
  navBlur: boolean;
  showLanguageSwitcher: boolean;
}

export interface SkillsUniverseConfig {
  starsEnabled: boolean;
  orbitalRingsEnabled: boolean;
  bloomEnabled: boolean;
  connectionsEnabled: boolean;
  radarGridEnabled: boolean;
  particleBurstsEnabled: boolean;
  autoRotate: boolean;
  orbitSpeed: number;
}

export interface AnimationSettings {
  loaderEnabled: boolean;
  scrollReveal: boolean;
  cardTilt: boolean;
  scrambleText: boolean;
  particleField: boolean;
  spatialZoom: boolean;
  stardustTrail: boolean;
  journeyAutoTour: boolean;
  journeyAudioCues: boolean;
  characterMotion: boolean;
  animationSpeed: number;
  parallaxIntensity: number;
  glowIntensity: number;
  skillsUniverse?: SkillsUniverseConfig;
}

export interface SeoSettings {
  siteTitle: string;
  metaDescription: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  canonicalUrl: string;
  robotsIndex: boolean;
}

export interface NavItemConfig {
  id: string;
  label: string;
  href: string;
  visible: boolean;
  order: number;
}

export interface NavigationSettings {
  ctaLabel: string;
  ctaHref: string;
  footerTagline: string;
  items: NavItemConfig[];
}

export interface SiteSettingsBundle {
  profile: ProfileSettings;
  contact: ContactSettings;
  typography: TypographySettings;
  appearance: AppearanceSettings;
  animations: AnimationSettings;
  seo: SeoSettings;
  navigation: NavigationSettings;
  admin_access: AdminAccessConfig;
}

export interface PageItem {
  id: number;
  slug: string;
  title: string;
  nav_label: string;
  sort_order: number;
  isVisible: boolean;
  hero_title: string;
  hero_subtitle: string;
  description: string;
  cta_label: string;
  cta_href: string;
  hero_image: string;
  isFeatured: boolean;
  status: 'published' | 'draft';
  updated_at: string;
}

export interface ProjectGalleryImage {
  id?: number;
  image_url: string;
  caption: string;
  alt_text: string;
  sort_order?: number;
}

export interface ProjectItem {
  id: number;
  slug: string;
  title: string;
  category: string;
  short_desc: string;
  full_desc: string;
  objectives: string[];
  features: string[];
  challenges: string;
  solutions: string;
  outcomes: string;
  techStack: string[];
  cover_image: string;
  cover_alt: string;
  github_url: string;
  live_url: string;
  status: 'published' | 'draft';
  isFeatured: boolean;
  sort_order: number;
  gallery: ProjectGalleryImage[];
  created_at?: string;
  updated_at?: string;
}

export type GalaxyThemeType = 'programming' | 'web' | 'cs' | 'ai' | 'cyber' | 'design';
export type SkillLearningStatus = 'Familiar' | 'Practicing' | 'Learning';

export interface SkillCategoryItem {
  id: number;
  slug: string;
  name: string;
  subtitle: string;
  icon_name: string;
  icon_url?: string;
  galaxy_theme?: GalaxyThemeType;
  accent_hex?: string;
  orbit_radius?: number;
  orbit_angle?: number;
  connections?: string[];
  sort_order: number;
}

export interface SkillItem {
  id: number;
  category_id: number;
  name: string;
  description: string;
  level: 'core' | 'learning';
  learning_status?: SkillLearningStatus;
  proficiency?: string;
  status?: 'published' | 'draft';
  icon_name: string;
  icon_url: string;
  icon_fit?: 'contain' | 'cover';
  icon_position?: string;
  image_url: string;
  planet_size?: number;
  orbit_radius?: number;
  orbit_angle?: number;
  glow_intensity?: number;
  relatedSkills?: string[];
  projectExamples?: string[];
  isFeatured: boolean;
  sort_order: number;
}

export interface MilestoneItem {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  short_desc: string;
  summary: string;
  date_label: string;
  location: string;
  highlights: string[];
  tags: string[];
  image_url: string;
  icon_name: string;
  doc_url: string;
  accent_hex: string;
  section_href: string;
  section_label: string;
  isFeatured: boolean;
  sort_order: number;
  status: 'published' | 'draft';
}

export interface CertificationItem {
  id: number;
  name: string;
  organization: string;
  issue_date: string;
  credential_id: string;
  verify_url: string;
  media_url: string;
  description: string;
  status: 'published' | 'draft';
  sort_order: number;
}

export interface ExperienceItem {
  id: number;
  role: string;
  organization: string;
  date_range: string;
  location: string;
  description: string;
  responsibilities: string[];
  image_url: string;
  link_url: string;
  status: 'published' | 'draft';
  sort_order: number;
}

export interface AchievementItem {
  id: number;
  title: string;
  category: string;
  issuer_or_event: string;
  date_label: string;
  description: string;
  link_url: string;
  image_url: string;
  isFeatured: boolean;
  status: 'published' | 'draft';
  sort_order: number;
}

export interface EducationItem {
  id: number;
  institution: string;
  degree: string;
  field_of_study: string;
  date_range: string;
  location: string;
  description: string;
  image_url: string;
  doc_url: string;
  status: 'published' | 'draft';
  sort_order: number;
}

export interface SocialLinkItem {
  id: number;
  platform: string;
  label: string;
  url: string;
  icon_name: string;
  isVisible: boolean;
  sort_order: number;
}

export interface LanguageItem {
  code: string;
  name: string;
  native_name: string;
  isDefault: boolean;
  isActive: boolean;
  sort_order: number;
}

export interface TranslationItem {
  id?: number;
  lang_code: string;
  entity_type: string;
  entity_id: string;
  field_key: string;
  value: string;
  updated_at?: string;
}

export interface MediaFileItem {
  id: number;
  filename: string;
  original_name: string;
  url: string;
  mime_type: string;
  size_bytes: number;
  width?: number;
  height?: number;
  folder: string;
  alt_text: string;
  created_at: string;
  updated_at: string;
}

export interface RevisionItem {
  id: number;
  version_num: number;
  summary: string;
  actor_email: string;
  created_at: string;
}

export interface AuditLogItem {
  id: number;
  actor_email: string;
  action: string;
  entity_type: string;
  entity_id: string;
  details_json: string;
  ip: string;
  created_at: string;
}

export interface AdminOverviewData {
  counts: {
    totalProjects: number;
    publishedProjects: number;
    draftProjects: number;
    totalSkills: number;
    totalCertifications: number;
    totalMilestones: number;
    totalExperience: number;
    totalAchievements: number;
    totalEducation: number;
    totalMedia: number;
  };
  lastContentUpdate: string;
  publishedVersion: number;
  publishedAt: string;
  publishedBy: string;
  recentActivity: AuditLogItem[];
}

export interface AdminStateData {
  settings: SiteSettingsBundle;
  pages: PageItem[];
  projects: ProjectItem[];
  skillCategories: SkillCategoryItem[];
  skills: SkillItem[];
  milestones: MilestoneItem[];
  certifications: CertificationItem[];
  experience: ExperienceItem[];
  achievements: AchievementItem[];
  education: EducationItem[];
  socialLinks: SocialLinkItem[];
  languages: LanguageItem[];
  translations: TranslationItem[];
  mediaFiles: MediaFileItem[];
  mediaUsage?: Record<string, string[]>;
  revisions: RevisionItem[];
  auditLogs: AuditLogItem[];
  users: AdminUser[];
  publishedMeta: { version_num: number; published_at: string; published_by: string } | null;
}

export interface DeployManifestInfo {
  versionNum: number;
  target: 'production' | 'preview-build';
  summary: string;
  builtAt: string;
  builtBy: string;
  bundleCount: number;
  bundleBytes: number;
  firebaseProjectId: string;
  firestoreDatabaseId: string;
  runUid: string;
}

export interface DeployBundleInfo {
  ready: boolean;
  hasIndexHtml: boolean;
  hasAdminHtml: boolean;
  fileCount: number;
  totalBytes: number;
  lastBuiltAt: string | null;
  manifest: DeployManifestInfo | null;
}

export interface DeployRunItem {
  id: number;
  run_uid: string;
  target: 'production' | 'preview-build';
  summary: string;
  published_version: number;
  status: 'running' | 'succeeded' | 'failed';
  publish_before_build: boolean;
  typecheck_enabled: boolean;
  duration_ms: number;
  bundle_count: number;
  bundle_bytes: number;
  log_output: string;
  error_message: string;
  actor_email: string;
  started_at: string;
  finished_at: string | null;
}

export interface DeployStatusResponse {
  bundle: DeployBundleInfo;
  publishedVersion: number;
  publishedAt: string;
  firebaseProjectId: string;
  firestoreDatabaseId: string;
  activeRun: DeployRunItem | null;
  runs: DeployRunItem[];
}

export type AdminSectionId =
  | 'overview'
  | 'about'
  | 'projects'
  | 'skills'
  | 'journey'
  | 'experience'
  | 'achievements'
  | 'certifications'
  | 'education'
  | 'contact'
  | 'typography'
  | 'languages'
  | 'media'
  | 'pages'
  | 'theme'
  | 'animations'
  | 'seo'
  | 'revisions'
  | 'deploy'
  | 'settings';
