import type {
  BulkDraftRow,
  Category,
  MenuData,
  ProjectItem,
  SiteConfig,
  ThemePalette,
} from '../types/menu';

/**
 * Formats a local phone number (e.g., 04126012186) into E.164 digits for wa.me links.
 */
export function normalizeWhatsAppDigits(rawNumber: string, countryCode = '58'): string {
  const digits = rawNumber.replace(/\D/g, '');
  const codeDigits = countryCode.replace(/\D/g, '') || '58';
  if (!digits) return codeDigits;
  if (digits.startsWith(codeDigits) && digits.length >= codeDigits.length + 9) {
    return digits;
  }
  const withoutLeadingZero = digits.startsWith('0') ? digits.slice(1) : digits;
  return `${codeDigits}${withoutLeadingZero}`;
}

export function buildWhatsAppPurchaseUrl(
  config: Pick<SiteConfig, 'whatsappNumber' | 'whatsappCountryCode' | 'whatsappGreeting'> & {
    brandTitle?: string;
  },
  project?: Pick<ProjectItem, 'title' | 'price'>
): string {
  const phone = normalizeWhatsAppDigits(config.whatsappNumber, config.whatsappCountryCode);
  const brand = config.brandTitle?.trim() || 'APEXGOLD';
  if (!project) {
    const helpMsg = `Hola ${brand}, necesito ayuda con una consulta sobre sus páginas web.`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(helpMsg)}`;
  }
  const formattedPrice = formatPrice(project.price);
  const prefix = config.whatsappGreeting?.trim() || `Hola ${brand}, me interesa solicitar una página web como`;
  const message = `${prefix} "${project.title}" (${formattedPrice}). ¿Me brindas más información?`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function formatPrice(price: number): string {
  const safe = Number.isFinite(price) && price >= 0 ? price : 0;
  return Number.isInteger(safe) ? `${safe}$` : `${safe.toFixed(2)}$`;
}

export function sanitizePriceInput(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, '');
  const parsed = Number.parseFloat(cleaned);
  if (!Number.isFinite(parsed) || parsed < 0) return 0;
  return Math.min(999999, Math.round(parsed * 100) / 100);
}

export function sanitizeSafeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('/') || trimmed.startsWith('#')) {
    return trimmed;
  }
  if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return '';
}

export function slugifyId(input: string, fallbackPrefix = 'item'): string {
  const base = input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const suffix = Math.random().toString(36).slice(2, 7);
  return base ? `${base}-${suffix}` : `${fallbackPrefix}-${suffix}`;
}

export function parseFeaturesText(text: string): string[] {
  return text
    .split(/\r?\n|,/)
    .map((line) => line.replace(/^[✓✔\uFE0F✅•*\-\s]+/, '').trim())
    .filter((line) => line.length > 0)
    .slice(0, 10)
    .map((line) => line.slice(0, 100));
}

export function pickRandomTheme(
  presets: ThemePalette[],
  currentThemeId: string,
  randomFn: () => number = Math.random
): ThemePalette {
  if (presets.length === 0) {
    throw new Error('No theme presets available');
  }
  if (presets.length === 1) return presets[0];
  const candidates = presets.filter((preset) => preset.id !== currentThemeId);
  const idx = Math.floor(randomFn() * candidates.length);
  return candidates[Math.max(0, Math.min(candidates.length - 1, idx))];
}

export function applyThemeToConfig(config: SiteConfig, palette: ThemePalette): SiteConfig {
  return {
    ...config,
    themeId: palette.id,
    bgColor: palette.bgColor,
    surfaceColor: palette.surfaceColor,
    surfaceHoverColor: palette.surfaceHoverColor,
    borderColor: palette.borderColor,
    accentColor: palette.accentColor,
    accentTextColor: palette.accentTextColor,
    textPrimaryColor: palette.textPrimaryColor,
    textSecondaryColor: palette.textSecondaryColor,
    whatsappColor: palette.whatsappColor,
    whatsappTextColor: palette.whatsappTextColor,
    bannerBgColor: palette.bannerBgColor,
    bannerTextColor: palette.bannerTextColor,
  };
}

export interface GroupedCategorySection {
  category: Category;
  items: ProjectItem[];
}

export function groupProjectsByCategory(
  categories: Category[],
  projects: ProjectItem[],
  activeCategoryId: string
): GroupedCategorySection[] {
  const sortedCategories = [...categories].sort((a, b) => a.order - b.order);
  const filteredCategories =
    activeCategoryId === 'all'
      ? sortedCategories
      : sortedCategories.filter((cat) => cat.id === activeCategoryId);

  return filteredCategories
    .map((category) => ({
      category,
      items: projects
        .filter((project) => project.categoryId === category.id)
        .sort((a, b) => a.order - b.order),
    }))
    .filter((section) => activeCategoryId !== 'all' || section.items.length > 0);
}

export function buildProjectsFromBulkRows(
  rows: BulkDraftRow[],
  existingProjects: ProjectItem[],
  fallbackCategoryId: string
): { created: ProjectItem[]; errors: string[] } {
  const errors: string[] = [];
  const created: ProjectItem[] = [];
  const orderCounters = new Map<string, number>();

  for (const existing of existingProjects) {
    const currentMax = orderCounters.get(existing.categoryId) ?? -1;
    if (existing.order > currentMax) {
      orderCounters.set(existing.categoryId, existing.order);
    }
  }

  rows.forEach((row, index) => {
    const title = row.title.trim();
    if (!title) {
      errors.push(`Fila ${index + 1}: falta el título del sitio.`);
      return;
    }
    const categoryId = row.categoryId || fallbackCategoryId;
    if (!categoryId) {
      errors.push(`Fila ${index + 1}: selecciona una categoría.`);
      return;
    }
    const nextOrder = (orderCounters.get(categoryId) ?? -1) + 1;
    orderCounters.set(categoryId, nextOrder);

    const features = parseFeaturesText(row.featuresText);
    created.push({
      id: slugifyId(title, 'site'),
      categoryId,
      title: title.slice(0, 80),
      description: row.description.trim().slice(0, 240),
      features:
        features.length > 0
          ? features
          : ['Panel Administrador', 'Tasa BCV automática', 'Editable a su gusto'],
      price: sanitizePriceInput(row.price),
      demoUrl: sanitizeSafeUrl(row.demoUrl),
      icon: row.icon || 'globe',
      previewImageUrl: sanitizeSafeUrl(row.previewImageUrl),
      order: nextOrder,
    });
  });

  return { created, errors };
}

export function loadLocalMenu(key: string): MenuData | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as MenuData;
    if (!parsed || !parsed.config || !Array.isArray(parsed.categories) || !Array.isArray(parsed.projects)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveLocalMenu(key: string, data: MenuData): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    window.localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function getMarqueeDurationSeconds(speed: SiteConfig['bannerSpeed']): string {
  switch (speed) {
    case 'slow':
      return '38s';
    case 'fast':
      return '16s';
    default:
      return '26s';
  }
}

export function isValidHexColor(hex: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(hex);
}

export function findFocusedCardIndex(
  cardCenters: number[],
  viewportCenterY: number,
  isAtTop: boolean,
  isAtBottom: boolean
): number {
  if (cardCenters.length === 0) return -1;
  if (cardCenters.length === 1) return 0;
  if (isAtBottom) return cardCenters.length - 1;
  if (isAtTop) return 0;

  let bestIndex = 0;
  let bestDistance = Math.abs(cardCenters[0] - viewportCenterY);
  for (let i = 1; i < cardCenters.length; i++) {
    const dist = Math.abs(cardCenters[i] - viewportCenterY);
    if (dist < bestDistance) {
      bestDistance = dist;
      bestIndex = i;
    }
  }
  return bestIndex;
}
