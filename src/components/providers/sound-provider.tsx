'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { soundEngine } from '@/lib/sound-engine';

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
  const [enabled, setEnabled] = useState(true);
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    const pref = soundEngine.isEnabled();
    setEnabled(pref);
    if (!pref) return;

    let cancelled = false;

    const removeListeners = () => {
      window.removeEventListener('pointerdown', handleFirstInteraction, true);
      window.removeEventListener('mousedown', handleFirstInteraction, true);
      window.removeEventListener('keydown', handleFirstInteraction, true);
      window.removeEventListener('touchstart', handleFirstInteraction, true);
      window.removeEventListener('click', handleFirstInteraction, true);
    };

    const handleFirstInteraction = async () => {
      const ok = await soundEngine.tryUnlock();
      if (!cancelled && ok) {
        setUnlocked(true);
        removeListeners();
      }
    };

    const unsubscribeState = soundEngine.onStateChange((running) => {
      if (!cancelled && running) {
        setUnlocked(true);
        removeListeners();
      }
    });

    soundEngine.tryUnlock().then((ok) => {
      if (!cancelled && ok) {
        setUnlocked(true);
      } else if (!cancelled) {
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
      if (ok) soundEngine.playUiTick();
      return;
    }

    soundEngine.playUiTick();
    soundEngine.setEnabled(false);
    setEnabled(false);
  }, [enabled]);

  return (
    <SoundContext.Provider value={{ enabled, unlocked, toggleSound }}>
      {children}
    </SoundContext.Provider>
  );
}
