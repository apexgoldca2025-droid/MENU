import { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import { KeyRound } from 'lucide-react';
import { AdminPanel } from './components/AdminPanel';
import { CyberBackdrop } from './components/CyberBackdrop';
import { ErrorBoundary } from './components/ErrorBoundary';
import { DynamicIcon } from './components/IconLibrary';
import { PWAInstallButton } from './components/PWAInstallButton';
import { ProjectCard } from './components/ProjectCard';
import { DEFAULT_MENU_DATA, LOCAL_STORAGE_KEY } from './data/defaults';
import {
  fetchMenuFromFirestore,
  isVerifiedAdminUser,
  saveMenuToFirestore,
  signInWithGoogle,
  signOutAdmin,
  subscribeAuth,
  testFirestoreConnection,
} from './firebase';
import { useAutoFullscreen } from './hooks/usePWAInstall';
import type { MenuData } from './types/menu';
import {
  buildWhatsAppPurchaseUrl,
  findFocusedCardIndex,
  groupProjectsByCategory,
  loadLocalMenu,
  saveLocalMenu,
} from './utils/menuLogic';

function MenuWorkspace() {
  const [menuData, setMenuData] = useState<MenuData>(() => {
    const cached = loadLocalMenu(LOCAL_STORAGE_KEY);
    return cached ?? DEFAULT_MENU_DATA;
  });
  const [draft, setDraft] = useState<MenuData>(menuData);
  const [activeCategoryId, setActiveCategoryId] = useState<string>('all');
  const [adminOpen, setAdminOpen] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [saveFeedback, setSaveFeedback] = useState<string>('');
  const [user, setUser] = useState<User | null>(null);
  const [toastMsg, setToastMsg] = useState<string>('');
  const [focusedCardId, setFocusedCardId] = useState<string | null>(null);

  useAutoFullscreen(!adminOpen);

  const isAdminUser = isVerifiedAdminUser(user);
  const activeData = adminOpen ? draft : menuData;
  const { config, categories, projects } = activeData;

  const isDirty = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(menuData),
    [draft, menuData]
  );

  // Apply dynamic theme colors to document root CSS variables
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--apex-bg', config.bgColor);
    root.style.setProperty('--apex-surface', config.surfaceColor);
    root.style.setProperty('--apex-surface-hover', config.surfaceHoverColor);
    root.style.setProperty('--apex-border', config.borderColor);
    root.style.setProperty('--apex-accent', config.accentColor);
    root.style.setProperty('--apex-accent-text', config.accentTextColor);
    root.style.setProperty('--apex-text-primary', config.textPrimaryColor);
    root.style.setProperty('--apex-text-secondary', config.textSecondaryColor);
    root.style.setProperty('--apex-wa', config.whatsappColor);
    root.style.setProperty('--apex-wa-text', config.whatsappTextColor);
    root.style.setProperty('--apex-banner-bg', config.bannerBgColor);
    root.style.setProperty('--apex-banner-text', config.bannerTextColor);
    document.title = `${config.brandTitle || 'APEXGOLD'}${config.brandSubtitle ? ` — ${config.brandSubtitle}` : ''}`;
  }, [config]);

  // Subscribe to Firebase Auth state
  useEffect(() => {
    return subscribeAuth((nextUser) => {
      setUser(nextUser);
    });
  }, []);

  // Validate Firestore connection & hydrate public menu once on mount
  useEffect(() => {
    let active = true;
    (async () => {
      await testFirestoreConnection();
      try {
        const remote = await fetchMenuFromFirestore();
        if (active && remote) {
          setMenuData(remote);
          setDraft(remote);
          saveLocalMenu(LOCAL_STORAGE_KEY, remote);
        }
      } catch {
        // Keep local cache / default seed silently when remote catalog is not yet initialized
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Ensure active category remains valid if a category was deleted
  useEffect(() => {
    if (
      activeCategoryId !== 'all' &&
      !categories.some((cat) => cat.id === activeCategoryId)
    ) {
      setActiveCategoryId('all');
    }
  }, [categories, activeCategoryId]);

  const sections = useMemo(
    () => groupProjectsByCategory(categories, projects, activeCategoryId),
    [categories, projects, activeCategoryId]
  );

  // Highlight whichever card is closest to the vertical center of the viewport as user scrolls
  useEffect(() => {
    if (adminOpen) return;

    let rafId: number | null = null;
    const updateFocusedCard = () => {
      rafId = null;
      const nodes = Array.from(
        document.querySelectorAll<HTMLElement>('[data-project-card-id]')
      );
      if (nodes.length === 0) {
        setFocusedCardId(null);
        return;
      }

      const centers = nodes.map((el) => {
        const rect = el.getBoundingClientRect();
        return rect.top + rect.height / 2;
      });
      const isAtTop = window.scrollY <= 24;
      const isAtBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 28;
      const nextIndex = findFocusedCardIndex(
        centers,
        window.innerHeight / 2,
        isAtTop,
        isAtBottom
      );
      const nextId = nextIndex >= 0 ? nodes[nextIndex].dataset.projectCardId ?? null : null;
      setFocusedCardId((prev) => (prev === nextId ? prev : nextId));
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateFocusedCard);
    };

    // Run once after layout settles
    scheduleUpdate();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [sections, adminOpen]);

  const openAdmin = () => {
    setDraft(menuData);
    setSaveFeedback('');
    setAdminOpen(true);
  };

  const closeAdmin = () => {
    setAdminOpen(false);
    setSaveFeedback('');
  };

  const handleDiscard = () => {
    setDraft(menuData);
    setSaveFeedback('Cambios descartados');
    window.setTimeout(() => setSaveFeedback(''), 2600);
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveFeedback('');
    const previous = menuData;
    const sanitizedNext: MenuData = {
      ...draft,
      config: {
        ...draft.config,
        brandTitle: draft.config.brandTitle.trim() || 'APEXGOLD',
      },
    };

    try {
      saveLocalMenu(LOCAL_STORAGE_KEY, sanitizedNext);
      setMenuData(sanitizedNext);
      setDraft(sanitizedNext);

      if (isAdminUser) {
        await saveMenuToFirestore(sanitizedNext, previous);
        setSaveFeedback('Cambios guardados y publicados en la nube');
        setToastMsg('Menú publicado correctamente');
      } else {
        setSaveFeedback('Cambios guardados localmente en este dispositivo');
        setToastMsg('Cambios guardados');
      }
      window.setTimeout(() => setToastMsg(''), 3200);
    } catch (error) {
      console.error('Error al guardar:', error);
      setSaveFeedback('Guardado local listo; no se pudo sincronizar con la nube');
    } finally {
      setSaving(false);
    }
  };

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
      setSaveFeedback('Sesión iniciada correctamente');
    } catch (error) {
      console.error('Error de inicio de sesión:', error);
      setSaveFeedback('No se pudo abrir el inicio de sesión de Google');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutAdmin();
      setSaveFeedback('Sesión cerrada');
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  const footerWhatsAppHref = buildWhatsAppPurchaseUrl(config);
  const sortedTabs = useMemo(
    () => [...categories].sort((a, b) => a.order - b.order),
    [categories]
  );

  const useBlueGradient = config.themeId === 'apex-gold';

  return (
    <div
      className="relative min-h-screen flex flex-col transition-colors duration-200 overflow-x-hidden"
      style={{
        backgroundColor: useBlueGradient ? 'transparent' : config.bgColor,
        backgroundImage: useBlueGradient
          ? undefined
          : `radial-gradient(ellipse 70% 38% at 50% -6%, ${config.accentColor}16 0%, transparent 70%)`,
        color: config.textPrimaryColor,
      }}
    >
      {useBlueGradient && <CyberBackdrop />}

      {/* Tiny frameless key icon tucked in the top-right corner */}
      <button
        type="button"
        onClick={openAdmin}
        aria-label="Abrir Panel Administrador"
        title="Panel Administrador"
        className="absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 z-20 inline-flex items-center justify-center w-8 h-8 rounded-full opacity-90 hover:opacity-100 transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{ color: config.accentColor }}
      >
        <KeyRound className="w-4 h-4" strokeWidth={1.9} aria-hidden="true" />
      </button>

      {/* Main content container */}
      <div className="relative z-10 flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 pt-7 sm:pt-9 pb-3 flex flex-col">
        {/* Centered bold APEXGOLD header */}
        <header id="inicio" className="text-center pb-7 sm:pb-8">
          <h1
            className="apex-wordmark inline-block px-2 tracking-[0.04em] leading-[1.06] max-w-full"
            style={{
              fontSize: 'clamp(1.85rem, 5.4vw, 2.95rem)',
            }}
          >
            {config.brandTitle}
          </h1>
          {config.brandSubtitle && (
            <p
              className="mt-2 text-[10.5px] sm:text-[11px] font-semibold tracking-[0.26em] uppercase truncate"
              style={{ color: useBlueGradient ? 'rgba(235, 244, 255, 0.92)' : config.textSecondaryColor }}
            >
              {config.brandSubtitle}
            </p>
          )}
        </header>

        {/* Category navigation tabs bar with transparent glass rail */}
        <nav
          aria-label="Categorías de proyectos"
          className="apex-rail px-2 mb-9 overflow-x-auto no-scrollbar"
        >
          <div role="tablist" className="flex items-center gap-1 min-w-max">
            <button
              type="button"
              role="tab"
              aria-selected={activeCategoryId === 'all'}
              onClick={() => setActiveCategoryId('all')}
              className="relative px-4 sm:px-5 py-3.5 text-[12.5px] sm:text-[13px] font-semibold tracking-[0.015em] whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
              style={{
                color:
                  activeCategoryId === 'all'
                    ? config.accentColor
                    : useBlueGradient
                    ? 'rgba(232, 243, 255, 0.88)'
                    : config.textSecondaryColor,
              }}
            >
              Todos
              {activeCategoryId === 'all' && (
                <span
                  className="absolute bottom-0 left-3.5 right-3.5 h-[2px] rounded-full"
                  style={{ backgroundColor: config.accentColor }}
                />
              )}
            </button>

            {sortedTabs.map((cat) => {
              const selected = activeCategoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveCategoryId(cat.id)}
                  className="relative px-4 sm:px-5 py-3.5 text-[12.5px] sm:text-[13px] font-medium tracking-[0.015em] whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
                  style={{
                    color: selected
                      ? config.accentColor
                      : useBlueGradient
                      ? 'rgba(232, 243, 255, 0.88)'
                      : config.textSecondaryColor,
                  }}
                >
                  {cat.name}
                  {selected && (
                    <span
                      className="absolute bottom-0 left-3.5 right-3.5 h-[2px] rounded-full"
                      style={{ backgroundColor: config.accentColor }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Main grouped menu cards */}
        <main className="flex-1 space-y-9">
          {sections.length === 0 ? (
            <div
              className="rounded-2xl border border-dashed p-10 text-center space-y-3"
              style={{
                borderColor: config.borderColor,
                backgroundColor: config.surfaceColor,
              }}
            >
              <p className="text-sm font-medium" style={{ color: config.textPrimaryColor }}>
                Aún no hay páginas en esta sección
              </p>
              <p className="text-xs" style={{ color: config.textSecondaryColor }}>
                Abre el Panel Administrador con el botón de llave para agregar nuevos enlaces y precios.
              </p>
              <button
                type="button"
                onClick={openAdmin}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl text-xs font-bold"
                style={{
                  backgroundColor: config.accentColor,
                  color: config.accentTextColor,
                }}
              >
                <KeyRound className="w-4 h-4" />
                Abrir Panel Administrador
              </button>
            </div>
          ) : (
            sections.map(({ category, items }) => (
              <section
                key={category.id}
                aria-labelledby={`section-${category.id}`}
                className="space-y-4"
              >
                {/* Section header with refined icon, micro-display title, and fading hairline rule */}
                <div className="flex items-center gap-3">
                  <span style={{ color: config.accentColor }} className="shrink-0 opacity-90">
                    <DynamicIcon name={category.icon} className="w-4 h-4" strokeWidth={1.85} />
                  </span>
                  <h2
                    id={`section-${category.id}`}
                    className="font-display text-[11.5px] sm:text-[12px] font-semibold tracking-[0.14em] uppercase whitespace-nowrap"
                    style={{ color: config.accentColor }}
                  >
                    {category.sectionTitle}
                  </h2>
                  <div
                    className="h-px flex-1"
                    style={{
                      backgroundImage: useBlueGradient
                        ? 'linear-gradient(90deg, rgba(186, 224, 255, 0.34) 0%, transparent 100%)'
                        : `linear-gradient(90deg, ${config.borderColor} 0%, transparent 100%)`,
                    }}
                    aria-hidden="true"
                  />
                </div>

                {/* Cards stack */}
                {items.length === 0 ? (
                  <p
                    className="text-xs py-3"
                    style={{ color: config.textSecondaryColor }}
                  >
                    Sin enlaces publicados en {category.name}.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {items.map((proj) => (
                      <ProjectCard
                        key={proj.id}
                        project={proj}
                        config={config}
                        isFocused={focusedCardId === proj.id}
                      />
                    ))}
                  </div>
                )}
              </section>
            ))
          )}
        </main>

        {/* Tiny green footer anchored at the very bottom edge */}
        <footer className="mt-auto pt-8 pb-1 flex flex-col items-center justify-center gap-2.5 text-center">
          <PWAInstallButton config={config} />
          <a
            href={footerWhatsAppHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Escribir a ${config.brandTitle || 'APEXGOLD'} por WhatsApp`}
            className="font-display text-[10px] font-semibold tracking-[0.12em] uppercase transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 rounded px-1.5 py-0.5"
            style={{ color: config.whatsappColor }}
          >
            {config.brandTitle || 'APEXGOLD'}
          </a>
        </footer>
      </div>

      {/* Subtle confirmation toast */}
      {toastMsg && !adminOpen && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-40 rounded-xl border px-4 py-2.5 text-xs font-semibold shadow-lg"
          style={{
            backgroundColor: config.surfaceColor,
            borderColor: config.whatsappColor,
            color: config.textPrimaryColor,
          }}
        >
          {toastMsg}
        </div>
      )}

      {/* Full Admin Panel modal/sheet */}
      <AdminPanel
        open={adminOpen}
        draft={draft}
        isDirty={isDirty}
        saving={saving}
        saveFeedback={saveFeedback}
        user={user}
        isAdminUser={isAdminUser}
        onClose={closeAdmin}
        onChangeDraft={setDraft}
        onDiscard={handleDiscard}
        onSave={handleSave}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MenuWorkspace />
    </ErrorBoundary>
  );
}
