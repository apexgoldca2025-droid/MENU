export type BannerSpeed = 'slow' | 'normal' | 'fast';
export type FeatureMarkerStyle = 'check' | 'dot';

export interface ThemePalette {
  id: string;
  name: string;
  description: string;
  bgColor: string;
  surfaceColor: string;
  surfaceHoverColor: string;
  borderColor: string;
  accentColor: string;
  accentTextColor: string;
  textPrimaryColor: string;
  textSecondaryColor: string;
  whatsappColor: string;
  whatsappTextColor: string;
  bannerBgColor: string;
  bannerTextColor: string;
}

export interface SiteConfig {
  brandTitle: string;
  brandSubtitle: string;
  whatsappNumber: string;
  whatsappCountryCode: string;
  whatsappGreeting: string;
  bannerEnabled: boolean;
  bannerText: string;
  bannerLink: string;
  bannerSpeed: BannerSpeed;
  featureMarker: FeatureMarkerStyle;
  themeId: string;
  bgColor: string;
  surfaceColor: string;
  surfaceHoverColor: string;
  borderColor: string;
  accentColor: string;
  accentTextColor: string;
  textPrimaryColor: string;
  textSecondaryColor: string;
  whatsappColor: string;
  whatsappTextColor: string;
  bannerBgColor: string;
  bannerTextColor: string;
}

export interface Category {
  id: string;
  name: string;
  sectionTitle: string;
  icon: string;
  order: number;
}

export interface ProjectItem {
  id: string;
  categoryId: string;
  title: string;
  description: string;
  features: string[];
  price: number;
  demoUrl: string;
  icon: string;
  previewImageUrl: string;
  order: number;
}

export interface MenuData {
  config: SiteConfig;
  categories: Category[];
  projects: ProjectItem[];
}

export interface BulkDraftRow {
  tempId: string;
  categoryId: string;
  title: string;
  price: string;
  demoUrl: string;
  icon: string;
  previewImageUrl: string;
  description: string;
  featuresText: string;
}
