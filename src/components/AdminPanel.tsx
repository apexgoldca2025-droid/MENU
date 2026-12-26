import { useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  CheckCircle2,
  CloudUpload,
  FolderKanban,
  KeyRound,
  Layers,
  LogOut,
  Megaphone,
  Palette,
  Save,
  X,
} from 'lucide-react';
import { ADMIN_EMAIL } from '../data/defaults';
import type { MenuData } from '../types/menu';
import { CategoriesTab } from './admin/CategoriesTab';
import { ColorsTab } from './admin/ColorsTab';
import { GeneralTab } from './admin/GeneralTab';
import { ProjectsTab } from './admin/ProjectsTab';

type AdminTabKey = 'general' | 'categories' | 'projects' | 'colors';

interface AdminPanelProps {
  open: boolean;
  draft: MenuData;
  isDirty: boolean;
  saving: boolean;
  saveFeedback: string;
  user: User | null;
  isAdminUser: boolean;
  onClose: () => void;
  onChangeDraft: (next: MenuData) => void;
  onDiscard: () => void;
  onSave: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function AdminPanel({
  open,
  draft,
  isDirty,
  saving,
  saveFeedback,
  user,
  isAdminUser,
  onClose,
  onChangeDraft,
  onDiscard,
  onSave,
  onSignIn,
  onSignOut,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTabKey>('projects');

  const projectCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of draft.projects) {
      map.set(p.categoryId, (map.get(p.categoryId) ?? 0) + 1);
    }
    return map;
  }, [draft.projects]);

  if (!open) return null;

  const { config } = draft;

  const tabs: { id: AdminTabKey; label: string; icon: typeof Megaphone }[] = [
    { id: 'projects', label: 'Enlaces y precios', icon: Layers },
    { id: 'categories', label: 'Pestañas', icon: FolderKanban },
    { id: 'general', label: 'Marca y WhatsApp', icon: Megaphone },
    { id: 'colors', label: 'Colores', icon: Palette },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.72)', backdropFilter: 'blur(6px)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Panel Administrador"
    >
      <div
        className="apex-sheet-in w-full max-w-4xl max-h-[92vh] sm:max-h-[88vh] flex flex-col rounded-t-[24px] sm:rounded-[20px] border overflow-hidden"
        style={{
          backgroundColor: config.surfaceColor,
          borderColor: config.borderColor,
          color: config.textPrimaryColor,
          boxShadow:
            'inset 0 1px 0 rgba(255,255,255,0.065), 0 28px 60px -20px rgba(0,0,0,0.88)',
        }}
      >
        {/* Header */}
        <header
          className="flex items-center justify-between gap-4 px-5 py-4 border-b shrink-0"
          style={{ borderColor: config.borderColor }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${config.accentColor}1c`, color: config.accentColor }}
            >
              <KeyRound className="w-4 h-4" strokeWidth={2.2} />
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-lg font-bold leading-tight truncate">
                Panel Administrador
              </h2>
              <p className="text-[11.5px] truncate" style={{ color: config.textSecondaryColor }}>
                Edita pestañas, enlaces, precios, vistas previas, WhatsApp y colores del menú.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel administrador"
            className="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-colors hover:bg-white/5"
            style={{ borderColor: config.borderColor, color: config.textPrimaryColor }}
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Cloud sync auth bar */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 px-5 py-2.5 border-b text-xs shrink-0"
          style={{
            borderColor: config.borderColor,
            backgroundColor: 'rgba(0,0,0,0.22)',
          }}
        >
          {user && isAdminUser ? (
            <>
              <span className="inline-flex items-center gap-1.5" style={{ color: config.whatsappColor }}>
                <CloudUpload className="w-3.5 h-3.5" />
                <span>Publicación en la nube activa ({user.email})</span>
              </span>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1 text-xs font-medium hover:underline"
                style={{ color: config.textSecondaryColor }}
              >
                <LogOut className="w-3.5 h-3.5" />
                Cerrar sesión
              </button>
            </>
          ) : user ? (
            <>
              <span style={{ color: config.textSecondaryColor }}>
                Sesión iniciada como {user.email}. Solo {ADMIN_EMAIL} publica en la nube; tus cambios se guardarán localmente.
              </span>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1 text-xs font-medium hover:underline"
                style={{ color: config.accentColor }}
              >
                <LogOut className="w-3.5 h-3.5" />
                Cambiar cuenta
              </button>
            </>
          ) : (
            <>
              <span style={{ color: config.textSecondaryColor }}>
                Edición local lista · Conecta Google para publicar en la nube para todos tus clientes.
              </span>
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex items-center gap-1.5 min-h-[30px] px-3 rounded-lg border text-[11.5px] font-semibold whitespace-nowrap shrink-0"
                style={{
                  borderColor: config.accentColor,
                  color: config.accentColor,
                }}
              >
                <CloudUpload className="w-3.5 h-3.5" />
                Conectar cuenta Google
              </button>
            </>
          )}
        </div>

        {/* Navigation tabs */}
        <nav
          aria-label="Secciones del panel administrador"
          className="flex items-center gap-1 px-4 sm:px-5 pt-3 border-b overflow-x-auto no-scrollbar shrink-0"
          style={{ borderColor: config.borderColor }}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className="relative inline-flex items-center gap-1.5 px-3.5 pb-3 pt-2 text-xs sm:text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors"
                style={{
                  color: active ? config.accentColor : config.textSecondaryColor,
                }}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {active && (
                  <span
                    className="absolute bottom-0 left-2 right-2 h-[2px] rounded-full"
                    style={{ backgroundColor: config.accentColor }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Scrollable tab content */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {activeTab === 'projects' && (
            <ProjectsTab
              categories={draft.categories}
              projects={draft.projects}
              config={draft.config}
              onChangeProjects={(nextProjects) =>
                onChangeDraft({ ...draft, projects: nextProjects })
              }
            />
          )}

          {activeTab === 'categories' && (
            <CategoriesTab
              categories={draft.categories}
              projectCounts={projectCounts}
              config={draft.config}
              onChangeCategories={(nextCategories) =>
                onChangeDraft({ ...draft, categories: nextCategories })
              }
            />
          )}

          {activeTab === 'general' && (
            <GeneralTab
              config={draft.config}
              onChange={(patch) =>
                onChangeDraft({
                  ...draft,
                  config: { ...draft.config, ...patch },
                })
              }
            />
          )}

          {activeTab === 'colors' && (
            <ColorsTab
              config={draft.config}
              onChangeConfig={(nextConfig) =>
                onChangeDraft({ ...draft, config: nextConfig })
              }
            />
          )}
        </div>

        {/* Sticky save footer */}
        <footer
          className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-t shrink-0"
          style={{
            borderColor: config.borderColor,
            backgroundColor: config.bgColor,
          }}
        >
          <div className="min-w-0 text-xs">
            {saveFeedback ? (
              <span
                className="inline-flex items-center gap-1.5 font-medium"
                style={{ color: config.whatsappColor }}
                role="status"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {saveFeedback}
              </span>
            ) : isDirty ? (
              <span style={{ color: config.accentColor }}>
                Tienes cambios sin guardar
              </span>
            ) : (
              <span style={{ color: config.textSecondaryColor }}>
                Todo está guardado
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              disabled={!isDirty || saving}
              onClick={onDiscard}
              className="min-h-[40px] px-4 rounded-xl border text-xs font-semibold disabled:opacity-40"
              style={{ borderColor: config.borderColor, color: config.textPrimaryColor }}
            >
              Descartar
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={onSave}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-5 rounded-xl text-xs font-bold whitespace-nowrap transition-transform active:scale-[0.98] disabled:opacity-60"
              style={{
                backgroundColor: config.accentColor,
                color: config.accentTextColor,
              }}
            >
              <Save className="w-4 h-4" />
              {saving ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
