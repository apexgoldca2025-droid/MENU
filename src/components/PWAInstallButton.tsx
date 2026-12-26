import { useState } from 'react';
import { Download, Maximize2, Minimize2, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { SiteConfig } from '../types/menu';

interface PWAInstallButtonProps {
  config: SiteConfig;
}

/**
 * Discreet in-app install / fullscreen trigger tucked unobtrusively near the bottom
 * so the APEXGOLD header stays spotless. Automatically hides install CTA when
 * already launched in standalone app mode.
 */
export function PWAInstallButton({ config }: PWAInstallButtonProps) {
  const {
    isInstallable,
    isInstalled,
    isIOS,
    isFullscreen,
    canRequestFullscreen,
    install,
    toggleFullscreen,
  } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  return (
    <>
      <div className="flex items-center justify-center gap-2 flex-wrap">
        {isInstallable && (
          <button
            type="button"
            onClick={install}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-semibold transition-colors hover:bg-white/10"
            style={{
              borderColor: 'rgba(125, 211, 252, 0.32)',
              backgroundColor: 'rgba(4, 15, 38, 0.44)',
              color: config.accentColor,
            }}
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>Instalar como app</span>
          </button>
        )}

        {!isInstallable && isIOS && (
          <button
            type="button"
            onClick={() => setShowIOSGuide(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-semibold transition-colors hover:bg-white/10"
            style={{
              borderColor: 'rgba(125, 211, 252, 0.32)',
              backgroundColor: 'rgba(4, 15, 38, 0.44)',
              color: config.accentColor,
            }}
          >
            <Share className="w-3.5 h-3.5 shrink-0" />
            <span>Abrir como app</span>
          </button>
        )}

        {canRequestFullscreen && (
          <button
            type="button"
            onClick={toggleFullscreen}
            data-exit-fullscreen={isFullscreen ? 'true' : undefined}
            aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Ver en pantalla completa'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-medium transition-colors hover:bg-white/10"
            style={{
              borderColor: 'rgba(125, 211, 252, 0.24)',
              backgroundColor: 'rgba(4, 15, 38, 0.36)',
              color: 'rgba(226, 238, 252, 0.88)',
            }}
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="w-3 h-3 shrink-0" />
                <span>Salir de pantalla completa</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3 h-3 shrink-0" />
                <span>Pantalla completa</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Step-by-step iOS Safari guide modal */}
      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(2, 6, 18, 0.78)', backdropFilter: 'blur(6px)' }}
          role="dialog"
          aria-modal="true"
          aria-label="Instalar en iPhone o iPad"
        >
          <div
            className="apex-sheet-in w-full max-w-sm rounded-2xl border p-5 space-y-4"
            style={{
              backgroundColor: '#091834',
              borderColor: 'rgba(125, 211, 252, 0.28)',
              color: '#f5f8fc',
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-sm font-bold" style={{ color: config.accentColor }}>
                  Abrir como aplicación
                </h3>
                <p className="text-[11.5px] text-sky-100/75 mt-0.5">
                  Así se abrirá sin la barra de navegación.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Cerrar instrucciones"
                className="w-8 h-8 rounded-lg border border-sky-200/20 flex items-center justify-center text-sky-100/80 hover:bg-white/5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ol className="text-xs text-sky-100/90 space-y-2.5 leading-relaxed list-decimal list-inside">
              <li>
                Toca el botón <strong>Compartir</strong> en la barra de Safari.
              </li>
              <li>
                Desliza y selecciona <strong>Agregar a inicio</strong>.
              </li>
              <li>
                Confirma tocando <strong>Agregar</strong>. El menú se abrirá a pantalla completa como una app.
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full min-h-[40px] rounded-xl text-xs font-bold"
              style={{
                backgroundColor: config.accentColor,
                color: config.accentTextColor,
              }}
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
}
