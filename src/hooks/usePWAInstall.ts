import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

let userDismissedFullscreen = false;

function isStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

function getFullscreenElement(): Element | null {
  if (typeof document === 'undefined') return null;
  const doc = document as Document & { webkitFullscreenElement?: Element | null };
  return doc.fullscreenElement || doc.webkitFullscreenElement || null;
}

function canUseFullscreenAPI(): boolean {
  if (typeof document === 'undefined') return false;
  const el = document.documentElement as HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void> | void;
  };
  return Boolean(
    (typeof el.requestFullscreen === 'function' ||
      typeof el.webkitRequestFullscreen === 'function') &&
      document.fullscreenEnabled !== false
  );
}

async function enterFullscreen(): Promise<boolean> {
  if (!canUseFullscreenAPI() || getFullscreenElement()) return Boolean(getFullscreenElement());
  const el = document.documentElement as HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void> | void;
  };
  try {
    if (typeof el.requestFullscreen === 'function') {
      await el.requestFullscreen({ navigationUI: 'hide' });
    } else if (typeof el.webkitRequestFullscreen === 'function') {
      await el.webkitRequestFullscreen();
    }
    return Boolean(getFullscreenElement());
  } catch {
    try {
      if (typeof el.requestFullscreen === 'function') {
        await el.requestFullscreen();
        return Boolean(getFullscreenElement());
      }
    } catch {
      // Browser blocked fullscreen outside supported gesture/context
    }
    return false;
  }
}

/**
 * Attempts to enter fullscreen mode automatically when the user enters the menu
 * (immediately if the browser already grants user activation, and otherwise on
 * the very first tap/click/keypress). Respects manual exit so it never annoys the user.
 */
export function useAutoFullscreen(enabled: boolean) {
  useEffect(() => {
    if (!enabled || isStandaloneMode() || !canUseFullscreenAPI()) return;

    const tryEnter = async (event?: Event) => {
      if (userDismissedFullscreen || getFullscreenElement()) return;

      const target = event?.target as HTMLElement | null;
      if (target?.closest('[data-exit-fullscreen]')) return;

      const entered = await enterFullscreen();
      if (entered) {
        cleanup();
      }
    };

    const handleVisibilityOrExit = () => {
      // If user explicitly exited fullscreen (e.g., Esc or system gesture), stop auto re-entering
      if (!getFullscreenElement() && userDismissedFullscreen) {
        cleanup();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        userDismissedFullscreen = true;
        cleanup();
        return;
      }
      void tryEnter(e);
    };

    const onClickOrTouch = (e: Event) => {
      void tryEnter(e);
    };

    const onFullscreenChange = () => {
      if (!getFullscreenElement()) {
        // User exited fullscreen after having entered it; respect their choice
        userDismissedFullscreen = true;
        cleanup();
      } else {
        cleanup();
      }
    };

    const cleanup = () => {
      window.removeEventListener('click', onClickOrTouch, true);
      window.removeEventListener('touchend', onClickOrTouch, true);
      window.removeEventListener('keydown', onKeyDown, true);
    };

    // Only call immediately if user activation is already present (avoids console errors)
    const navWithActivation = window.navigator as Navigator & {
      userActivation?: { isActive: boolean };
    };
    if (!userDismissedFullscreen && navWithActivation.userActivation?.isActive) {
      void tryEnter();
    }

    if (!userDismissedFullscreen && !getFullscreenElement()) {
      window.addEventListener('click', onClickOrTouch, true);
      window.addEventListener('touchend', onClickOrTouch, true);
      window.addEventListener('keydown', onKeyDown, true);
    }

    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('webkitfullscreenchange', onFullscreenChange);
    document.addEventListener('visibilitychange', handleVisibilityOrExit);

    return () => {
      cleanup();
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', onFullscreenChange);
      document.removeEventListener('visibilitychange', handleVisibilityOrExit);
    };
  }, [enabled]);
}

/**
 * Manages PWA standalone detection, Android/Desktop native install prompt,
 * iOS Safari detection, and optional fullscreen toggling.
 */
export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    setIsInstalled(isStandaloneMode());
    setIsFullscreen(Boolean(getFullscreenElement()));

    const ua = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(ua);
    setIsIOS(isIOSDevice);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(getFullscreenElement()));
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  const toggleFullscreen = async () => {
    try {
      const current = getFullscreenElement();
      if (!current) {
        userDismissedFullscreen = false;
        await enterFullscreen();
      } else {
        userDismissedFullscreen = true;
        const doc = document as Document & {
          webkitExitFullscreen?: () => Promise<void> | void;
        };
        if (typeof doc.exitFullscreen === 'function') {
          await doc.exitFullscreen();
        } else if (typeof doc.webkitExitFullscreen === 'function') {
          await doc.webkitExitFullscreen();
        }
      }
    } catch {
      // Browser may block fullscreen outside supported environments
    }
  };

  const canRequestFullscreen = canUseFullscreenAPI();

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    isFullscreen,
    canRequestFullscreen,
    install,
    toggleFullscreen,
  };
}
