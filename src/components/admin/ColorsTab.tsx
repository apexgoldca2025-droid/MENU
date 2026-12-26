import { RotateCcw, Shuffle } from 'lucide-react';
import { THEME_PRESETS } from '../../data/defaults';
import type { SiteConfig, ThemePalette } from '../../types/menu';
import { applyThemeToConfig, isValidHexColor, pickRandomTheme } from '../../utils/menuLogic';

interface ColorsTabProps {
  config: SiteConfig;
  onChangeConfig: (next: SiteConfig) => void;
}

const COLOR_FIELDS: { key: keyof SiteConfig; label: string }[] = [
  { key: 'bgColor', label: 'Fondo principal' },
  { key: 'surfaceColor', label: 'Fondo de tarjetas' },
  { key: 'borderColor', label: 'Borde de tarjetas' },
  { key: 'accentColor', label: 'Acento y botón Demo' },
  { key: 'accentTextColor', label: 'Texto botón Demo' },
  { key: 'textPrimaryColor', label: 'Texto principal' },
  { key: 'textSecondaryColor', label: 'Texto secundario' },
  { key: 'whatsappColor', label: 'Verde WhatsApp y checks' },
  { key: 'whatsappTextColor', label: 'Texto botón WhatsApp' },
];

export function ColorsTab({ config, onChangeConfig }: ColorsTabProps) {
  const handleSelectPalette = (palette: ThemePalette) => {
    onChangeConfig(applyThemeToConfig(config, palette));
  };

  const handleRandomPalette = () => {
    const next = pickRandomTheme(THEME_PRESETS, config.themeId);
    onChangeConfig(applyThemeToConfig(config, next));
  };

  const handleReset = () => {
    onChangeConfig(applyThemeToConfig(config, THEME_PRESETS[0]));
  };

  const handleColorInput = (key: keyof SiteConfig, value: string) => {
    if (isValidHexColor(value)) {
      onChangeConfig({
        ...config,
        themeId: 'custom',
        [key]: value,
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Random recommendation header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-sm font-semibold" style={{ color: config.textPrimaryColor }}>
            Paletas recomendadas
          </h3>
          <p className="text-xs mt-0.5" style={{ color: config.textSecondaryColor }}>
            Prueba combinaciones equilibradas al instante o ajusta cada color a mano.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRandomPalette}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl text-xs font-bold transition-transform active:scale-[0.98]"
            style={{ backgroundColor: config.accentColor, color: config.accentTextColor }}
          >
            <Shuffle className="w-4 h-4" />
            Combinación aleatoria
          </button>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Restaurar colores originales APEXGOLD"
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl border text-xs font-medium"
            style={{ borderColor: config.borderColor, color: config.textSecondaryColor }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Original
          </button>
        </div>
      </div>

      {/* Curated palette gallery */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {THEME_PRESETS.map((palette) => {
          const active = config.themeId === palette.id;
          return (
            <button
              key={palette.id}
              type="button"
              onClick={() => handleSelectPalette(palette)}
              className="rounded-xl border p-3 text-left transition-colors flex flex-col gap-2"
              style={{
                borderColor: active ? palette.accentColor : config.borderColor,
                backgroundColor: active ? `${config.accentColor}14` : 'rgba(255,255,255,0.02)',
              }}
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <span className="text-xs font-semibold" style={{ color: config.textPrimaryColor }}>
                  {palette.name}
                </span>
                <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
                  {[palette.bgColor, palette.surfaceColor, palette.accentColor, palette.whatsappColor].map(
                    (swatch, i) => (
                      <span
                        key={i}
                        className="w-4 h-4 rounded-full border border-white/20"
                        style={{ backgroundColor: swatch }}
                      />
                    )
                  )}
                </div>
              </div>
              <span className="text-[11px] leading-snug" style={{ color: config.textSecondaryColor }}>
                {palette.description}
              </span>
            </button>
          );
        })}
      </div>

      <hr style={{ borderColor: config.borderColor }} />

      {/* Granular color pickers */}
      <section className="space-y-3">
        <h3 className="font-display text-sm font-semibold" style={{ color: config.textPrimaryColor }}>
          Personalización manual
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {COLOR_FIELDS.map(({ key, label }) => {
            const currentValue = String(config[key] || '#000000');
            return (
              <label
                key={key}
                className="flex items-center justify-between gap-3 rounded-xl border px-3 py-2 cursor-pointer"
                style={{ borderColor: config.borderColor, backgroundColor: 'rgba(0,0,0,0.2)' }}
              >
                <span className="text-xs font-medium min-w-0 truncate" style={{ color: config.textPrimaryColor }}>
                  {label}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className="text-[11px] font-mono tabular-nums uppercase"
                    style={{ color: config.textSecondaryColor }}
                  >
                    {currentValue}
                  </span>
                  <input
                    type="color"
                    value={isValidHexColor(currentValue) ? currentValue : '#000000'}
                    onChange={(e) => handleColorInput(key, e.target.value)}
                    className="w-7 h-7 rounded-md border-0 bg-transparent cursor-pointer p-0"
                  />
                </div>
              </label>
            );
          })}
        </div>
      </section>
    </div>
  );
}
