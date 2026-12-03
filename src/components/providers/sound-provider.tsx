'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { soundEngine } from '@/lib/sound-engine';
import { useTheme } from '@/components/theme-provider';

interface SoundContextValue {
  enabled: boolean;
  unlocked: boolean;
  toggleSound: () => Promise<void>;
}

const SoundContext = createContext<SoundContextValue>({
  enabled: true,
  unlocked: false,
  toggleSound: async () => {},
});

export function useSound() {
  return useContext(SoundContext);
}

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const { isDark } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const playedIntroRef = useRef(false);

  useEffect(() => {
    setMounted(true);
    const pref = soundEngine.isEnabled();
    setEnabled(pref);

    if (!pref) return;

    let cancelled = false;

    const triggerIntroIfRunning = (isRunning: boolean) => {
      if (cancelled || !isRunning) return false;
      setUnlocked(true);
      if (!playedIntroRef.current && soundEngine.isEnabled()) {
        playedIntroRef.current = true;
        soundEngine.playStartupChime();
      }
      return true;
    };

    const removeListeners = () => {
      window.removeEventListener('pointerdown', handleFirstInteraction, true);
      window.removeEventListener('mousedown', handleFirstInteraction, true);
      window.removeEventListener('keydown', handleFirstInteraction, true);
      window.removeEventListener('touchstart', handleFirstInteraction, true);
      window.removeEventListener('click', handleFirstInteraction, true);
    };

    const handleFirstInteraction = async (event: Event) => {
      const target = event.target as Element | null;
      if (target?.closest('[data-sound-toggle="true"]')) return;

      const ok = await soundEngine.tryUnlock();
      if (triggerIntroIfRunning(ok)) {
        removeListeners();
      }
    };

    const unsubscribeState = soundEngine.onStateChange((running) => {
      if (triggerIntroIfRunning(running)) {
        removeListeners();
      }
    });

    // Attempt immediate audio start as soon as the website opens
    soundEngine.tryUnlock().then((ok) => {
      if (!triggerIntroIfRunning(ok) && !cancelled) {
        window.addEventListener('pointerdown', handleFirstInteraction, { capture: true, passive: true });
        window.addEventListener('mousedown', handleFirstInteraction, { capture: true, passive: true });
        window.addEventListener('keydown', handleFirstInteraction, { capture: true, passive: true });
        window.addEventListener('touchstart', handleFirstInteraction, { capture: true, passive: true });
        window.addEventListener('click', handleFirstInteraction, { capture: true, passive: true });
      }
    });

    return () => {
      cancelled = true;
      unsubscribeState();
      removeListeners();
    };
  }, []);

  const toggleSound = useCallback(async () => {
    if (!enabled) {
      soundEngine.setEnabled(true);
      setEnabled(true);
      const ok = await soundEngine.tryUnlock();
      setUnlocked(ok);
      if (ok) {
        playedIntroRef.current = true;
        soundEngine.playStartupChime();
      }
      return;
    }

    soundEngine.playUiTick();
    soundEngine.setEnabled(false);
    setEnabled(false);
  }, [enabled]);

  return (
    <SoundContext.Provider value={{ enabled, unlocked, toggleSound }}>
      {children}

      {mounted && (
        <button
          type="button"
          data-sound-toggle="true"
          onClick={toggleSound}
          aria-label={enabled ? 'Mute website sound' : 'Unmute website sound'}
          title={enabled ? 'Sound On — click to mute' : 'Muted — click to turn sound on'}
          className={`fixed bottom-4 right-4 z-50 print:hidden inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider shadow-lg backdrop-blur-md transition-all duration-200 hover:scale-105 ${
            isDark
              ? 'border-[#E5A956]/35 bg-[#14161C]/90 text-[#F5F2EB] hover:border-[#E5A956]'
              : 'border-[#D6CCBD] bg-[#FAF6EE]/95 text-[#17181C] hover:border-[#B9732F]'
          }`}
        >
          {enabled ? (
            <>
              <Volume2 className={`h-3.5 w-3.5 ${isDark ? 'text-[#E5A956]' : 'text-[#B9732F]'}`} />
              <span>Sound On</span>
            </>
          ) : (
            <>
              <VolumeX className="h-3.5 w-3.5 opacity-60" />
              <span className="opacity-75">Muted</span>
            </>
          )}
        </button>
      )}
    </SoundContext.Provider>
  );
}
