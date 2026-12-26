import { useState } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import type { ProjectItem, SiteConfig } from '../types/menu';
import { buildWhatsAppPurchaseUrl, formatPrice, sanitizeSafeUrl } from '../utils/menuLogic';
import { DynamicIcon, WhatsAppIcon } from './IconLibrary';

interface ProjectCardProps {
  project: ProjectItem;
  config: SiteConfig;
  isFocused?: boolean;
}

export function ProjectCard({ project, config, isFocused = false }: ProjectCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const safePreviewUrl = sanitizeSafeUrl(project.previewImageUrl);
  const showPreview = Boolean(safePreviewUrl) && !imgFailed;
  const demoHref = sanitizeSafeUrl(project.demoUrl);
  const whatsappHref = buildWhatsAppPurchaseUrl(config, project);
  const priceLabel = formatPrice(project.price);

  return (
    <article
      data-project-card-id={project.id}
      data-focused={isFocused ? 'true' : 'false'}
      className={`apex-card p-5 sm:p-6${isFocused ? ' apex-card-focused' : ''}`}
      style={
        isFocused
          ? {
              boxShadow: `0 24px 48px -12px rgba(0, 4, 16, 0.9), 0 0 38px -4px ${config.accentColor}a8, 0 0 22px -4px rgba(56, 189, 248, 0.62)`,
            }
          : undefined
      }
    >
      <div className="flex flex-col sm:flex-row sm:items-center gap-5">
        {/* Left: Refined squircle preview image or metallic-bezel icon */}
        <div className="flex items-start sm:items-center gap-4 sm:gap-5 flex-1 min-w-0">
          <div
            className="relative shrink-0 w-14 h-14 sm:w-[62px] sm:h-[62px] rounded-[14px] overflow-hidden flex items-center justify-center border transition-all duration-150"
            style={{
              backgroundColor: isFocused
                ? `${config.accentColor}38`
                : `${config.accentColor}12`,
              borderColor: isFocused
                ? `${config.accentColor}cc`
                : `${config.accentColor}30`,
              boxShadow: isFocused ? `0 0 22px -3px ${config.accentColor}88` : undefined,
              transform: isFocused ? 'scale(1.06)' : 'scale(1)',
            }}
          >
            {showPreview ? (
              <img
                src={safePreviewUrl}
                alt={`Vista previa de ${project.title}`}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <span style={{ color: config.accentColor }}>
                <DynamicIcon name={project.icon} className="w-6 h-6 sm:w-[26px] sm:h-[26px]" strokeWidth={1.7} />
              </span>
            )}
          </div>

          {/* Center: Crisp typography + structured description and green checklist */}
          <div className="flex-1 min-w-0">
            <h3
              className="font-display text-[15px] sm:text-[16.5px] font-semibold tracking-[0.02em] leading-snug break-words"
              style={{ color: config.textPrimaryColor }}
            >
              {project.title}
            </h3>

            {project.description && (
              <p
                className="mt-1.5 text-[13px] sm:text-[13.5px] leading-[1.6] font-normal max-w-[54ch]"
                style={{ color: config.themeId === 'apex-gold' ? 'rgba(226, 238, 252, 0.88)' : config.textSecondaryColor }}
              >
                {project.description}
              </p>
            )}

            {project.features.length > 0 && (
              <ul
                className="mt-3 pt-3 border-t flex flex-col gap-1.5"
                style={{ borderColor: config.themeId === 'apex-gold' ? 'rgba(186, 224, 255, 0.14)' : 'rgba(255, 255, 255, 0.06)' }}
                aria-label={`Características incluidas en ${project.title}`}
              >
                {project.features.map((feature, idx) => (
                  <li
                    key={`${project.id}-feat-${idx}`}
                    className="flex items-center gap-2.5 text-[12.5px] font-medium leading-snug"
                    style={{ color: config.themeId === 'apex-gold' ? 'rgba(232, 242, 255, 0.92)' : config.textSecondaryColor }}
                  >
                    {config.featureMarker === 'dot' ? (
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: config.whatsappColor }}
                        aria-hidden="true"
                      />
                    ) : (
                      <Check
                        className="w-3.5 h-3.5 shrink-0"
                        style={{ color: config.whatsappColor }}
                        strokeWidth={2.75}
                        aria-hidden="true"
                      />
                    )}
                    <span className="min-w-0 break-words">{feature}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Right: Elevated specular action buttons */}
        <div className="flex flex-row sm:flex-col gap-2.5 sm:w-[190px] shrink-0 pt-1 sm:pt-0">
          {demoHref ? (
            <a
              href={demoHref}
              target={demoHref.startsWith('http') ? '_blank' : undefined}
              rel={demoHref.startsWith('http') ? 'noopener noreferrer' : undefined}
              aria-label={`Ver demo de ${project.title}`}
              className="group/demo apex-btn flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 text-[12.5px] font-semibold tracking-[0.04em] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{
                backgroundColor: config.accentColor,
                color: config.accentTextColor,
              }}
            >
              <span>VER DEMO</span>
              <ArrowUpRight
                className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover/demo:translate-x-[1.5px] group-hover/demo:-translate-y-[1.5px]"
                strokeWidth={2.2}
                aria-hidden="true"
              />
            </a>
          ) : (
            <button
              type="button"
              disabled
              aria-label={`Demo no configurada para ${project.title}`}
              className="apex-btn flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 text-[12.5px] font-semibold tracking-[0.04em] whitespace-nowrap opacity-50 cursor-not-allowed"
              style={{
                backgroundColor: config.accentColor,
                color: config.accentTextColor,
              }}
            >
              <span>VER DEMO</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
            </button>
          )}

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Adquirir ${project.title} por ${priceLabel} por WhatsApp`}
            className="apex-btn flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 text-[12.5px] font-semibold tracking-[0.01em] whitespace-nowrap tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              backgroundColor: config.whatsappColor,
              color: config.whatsappTextColor,
            }}
          >
            <WhatsAppIcon className="w-4 h-4 shrink-0" />
            <span>Adquirir por {priceLabel}</span>
          </a>
        </div>
      </div>
    </article>
  );
}
