import { Check, Circle } from 'lucide-react';
import type { FeatureMarkerStyle, SiteConfig } from '../../types/menu';

interface GeneralTabProps {
  config: SiteConfig;
  onChange: (patch: Partial<SiteConfig>) => void;
}

export function GeneralTab({ config, onChange }: GeneralTabProps) {
  const inputStyle = {
    backgroundColor: 'rgba(0,0,0,0.28)',
    borderColor: config.borderColor,
    color: config.textPrimaryColor,
  };

  return (
    <div className="space-y-6">
      {/* Identidad y Contacto WhatsApp */}
      <section className="space-y-3.5">
        <div>
          <h3 className="font-display text-sm font-semibold" style={{ color: config.textPrimaryColor }}>
            Título y contacto WhatsApp
          </h3>
          <p className="text-xs mt-0.5" style={{ color: config.textSecondaryColor }}>
            Se actualiza en el encabezado, todos los botones de compra y el enlace del pie de página.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="admin-brand-title"
              className="block text-xs font-medium mb-1.5"
              style={{ color: config.textSecondaryColor }}
            >
              Título principal
            </label>
            <input
              id="admin-brand-title"
              type="text"
              maxLength={60}
              value={config.brandTitle}
              onChange={(e) => onChange({ brandTitle: e.target.value })}
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2"
              style={inputStyle}
            />
          </div>

          <div>
            <label
              htmlFor="admin-brand-subtitle"
              className="block text-xs font-medium mb-1.5"
              style={{ color: config.textSecondaryColor }}
            >
              Subtítulo
            </label>
            <input
              id="admin-brand-subtitle"
              type="text"
              maxLength={120}
              value={config.brandSubtitle}
              onChange={(e) => onChange({ brandSubtitle: e.target.value })}
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2"
              style={inputStyle}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label
              htmlFor="admin-wa-code"
              className="block text-xs font-medium mb-1.5"
              style={{ color: config.textSecondaryColor }}
            >
              Código país
            </label>
            <input
              id="admin-wa-code"
              type="text"
              maxLength={5}
              value={config.whatsappCountryCode}
              onChange={(e) => onChange({ whatsappCountryCode: e.target.value.replace(/\D/g, '') })}
              placeholder="58"
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm tabular-nums focus:outline-none focus:ring-2"
              style={inputStyle}
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="admin-wa-number"
              className="block text-xs font-medium mb-1.5"
              style={{ color: config.textSecondaryColor }}
            >
              Número de WhatsApp
            </label>
            <input
              id="admin-wa-number"
              type="tel"
              maxLength={20}
              value={config.whatsappNumber}
              onChange={(e) => onChange({ whatsappNumber: e.target.value })}
              placeholder="04126012186"
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm tabular-nums focus:outline-none focus:ring-2"
              style={inputStyle}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="admin-wa-greeting"
            className="block text-xs font-medium mb-1.5"
            style={{ color: config.textSecondaryColor }}
          >
            Mensaje automático al solicitar una página
          </label>
          <input
            id="admin-wa-greeting"
            type="text"
            maxLength={220}
            value={config.whatsappGreeting}
            onChange={(e) => onChange({ whatsappGreeting: e.target.value })}
            placeholder="Hola APEXGOLD, me interesa solicitar una página web como"
            className="w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2"
            style={inputStyle}
          />
        </div>
      </section>

      <hr style={{ borderColor: config.borderColor }} />

      {/* Estilo de lista verde en cada cuadro */}
      <section className="space-y-3">
        <div>
          <h3 className="font-display text-sm font-semibold" style={{ color: config.textPrimaryColor }}>
            Estilo de la lista en cada descripción
          </h3>
          <p className="text-xs mt-0.5" style={{ color: config.textSecondaryColor }}>
            Elige si las características se muestran con chulitos verdes o puntitos verdes.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {([
            { id: 'check' as FeatureMarkerStyle, label: 'Chulitos verdes', sample: 'Panel Administrador' },
            { id: 'dot' as FeatureMarkerStyle, label: 'Puntitos verdes', sample: 'Tasa BCV automática' },
          ]).map((opt) => {
            const active = config.featureMarker === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChange({ featureMarker: opt.id })}
                className="flex flex-col items-start gap-2 rounded-xl border p-3.5 text-left transition-colors"
                style={{
                  borderColor: active ? config.accentColor : config.borderColor,
                  backgroundColor: active ? `${config.accentColor}12` : 'rgba(0,0,0,0.2)',
                }}
              >
                <span className="text-xs font-semibold" style={{ color: config.textPrimaryColor }}>
                  {opt.label}
                </span>
                <span className="inline-flex items-center gap-2 text-xs" style={{ color: config.textSecondaryColor }}>
                  {opt.id === 'check' ? (
                    <Check className="w-3.5 h-3.5" style={{ color: config.whatsappColor }} strokeWidth={2.8} />
                  ) : (
                    <Circle
                      className="w-2.5 h-2.5"
                      fill={config.whatsappColor}
                      color={config.whatsappColor}
                    />
                  )}
                  {opt.sample}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
