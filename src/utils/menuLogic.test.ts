import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyThemeToConfig,
  buildProjectsFromBulkRows,
  buildWhatsAppPurchaseUrl,
  findFocusedCardIndex,
  formatPrice,
  groupProjectsByCategory,
  normalizeWhatsAppDigits,
  parseFeaturesText,
  pickRandomTheme,
  sanitizePriceInput,
  sanitizeSafeUrl,
} from './menuLogic';
import { DEFAULT_MENU_DATA, THEME_PRESETS } from '../data/defaults';

test('normalizes Venezuelan local phone number into wa.me digits', () => {
  assert.equal(normalizeWhatsAppDigits('04126012186', '58'), '584126012186');
  assert.equal(normalizeWhatsAppDigits('+58 412-601-2186', '58'), '584126012186');
  assert.equal(normalizeWhatsAppDigits('4126012186', '58'), '584126012186');
});

test('builds WhatsApp purchase URL with project title and formatted price', () => {
  const url = buildWhatsAppPurchaseUrl(DEFAULT_MENU_DATA.config, {
    title: 'TIENDA E-COMMERCE',
    price: 25,
  });
  assert.ok(url.startsWith('https://wa.me/584126012186?text='));
  const decoded = decodeURIComponent(url);
  assert.ok(decoded.includes('solicitar una página web como "TIENDA E-COMMERCE"'));
  assert.ok(decoded.includes('(25$)'));

  const generalUrl = buildWhatsAppPurchaseUrl(DEFAULT_MENU_DATA.config);
  assert.equal(
    decodeURIComponent(generalUrl),
    'https://wa.me/584126012186?text=Hola APEXGOLD, necesito ayuda con una consulta sobre sus páginas web.'
  );
});

test('formats and sanitizes prices accurately', () => {
  assert.equal(formatPrice(25), '25$');
  assert.equal(formatPrice(19.5), '19.50$');
  assert.equal(sanitizePriceInput('$35'), 35);
  assert.equal(sanitizePriceInput('abc'), 0);
  assert.equal(sanitizePriceInput('-10'), 10);
});

test('sanitizes URLs and rejects javascript: schemes', () => {
  assert.equal(sanitizeSafeUrl('https://example.com'), 'https://example.com');
  assert.equal(sanitizeSafeUrl('mitienda.com'), 'https://mitienda.com');
  assert.equal(sanitizeSafeUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeSafeUrl(''), '');
});

test('parses green checklist feature lines and strips bullet prefixes', () => {
  const items = parseFeaturesText('✔️ Panel Administrador\n• Tasa BCV automática\n- Editable a su gusto\n');
  assert.deepEqual(items, [
    'Panel Administrador',
    'Tasa BCV automática',
    'Editable a su gusto',
  ]);
});

test('random theme picker never returns the currently active theme when multiple exist', () => {
  const picked = pickRandomTheme(THEME_PRESETS, 'apex-gold', () => 0);
  assert.notEqual(picked.id, 'apex-gold');
  const updated = applyThemeToConfig(DEFAULT_MENU_DATA.config, picked);
  assert.equal(updated.themeId, picked.id);
  assert.equal(updated.accentColor, picked.accentColor);
});

test('groups projects by category and filters active tab cleanly', () => {
  const allGroups = groupProjectsByCategory(
    DEFAULT_MENU_DATA.categories,
    DEFAULT_MENU_DATA.projects,
    'all'
  );
  assert.equal(allGroups.length, 5);
  assert.equal(allGroups[0].category.id, 'ecommerce');
  assert.equal(allGroups[0].items.length, 2);

  const rifasOnly = groupProjectsByCategory(
    DEFAULT_MENU_DATA.categories,
    DEFAULT_MENU_DATA.projects,
    'rifas'
  );
  assert.equal(rifasOnly.length, 1);
  assert.equal(rifasOnly[0].items[0].title, 'SISTEMA DE RIFAS DIGITALES');
});

test('bulk row builder creates projects across different categories and validates empty titles', () => {
  const result = buildProjectsFromBulkRows(
    [
      {
        tempId: '1',
        categoryId: 'ecommerce',
        title: 'Tienda de Ropa',
        price: '30',
        demoUrl: 'ropa.com',
        icon: 'store',
        previewImageUrl: '',
        description: 'Moda con carrito.',
        featuresText: 'Panel Administrador\nTasa BCV automática\nEditable a su gusto',
      },
      {
        tempId: '2',
        categoryId: 'rifas',
        title: '   ',
        price: '25',
        demoUrl: '',
        icon: 'ticket',
        previewImageUrl: '',
        description: '',
        featuresText: '',
      },
    ],
    DEFAULT_MENU_DATA.projects,
    'ecommerce'
  );
  assert.equal(result.created.length, 1);
  assert.equal(result.created[0].title, 'Tienda de Ropa');
  assert.equal(result.created[0].price, 30);
  assert.equal(result.created[0].demoUrl, 'https://ropa.com');
  assert.equal(result.created[0].order, 2);
  assert.equal(result.errors.length, 1);
});

test('selects the card closest to viewport center while respecting top and bottom edges', () => {
  const centers = [180, 460, 740, 1020];
  assert.equal(findFocusedCardIndex([], 450, false, false), -1);
  assert.equal(findFocusedCardIndex([300], 450, false, false), 0);
  assert.equal(findFocusedCardIndex(centers, 450, true, false), 0);
  assert.equal(findFocusedCardIndex(centers, 450, false, false), 1);
  assert.equal(findFocusedCardIndex(centers, 760, false, false), 2);
  assert.equal(findFocusedCardIndex(centers, 450, false, true), 3);
});
