import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { useAuth } from '../lib/auth';
import { resolveExperience, type Experience } from './registry';

interface ExperienceState {
  /** The experience currently being shown (may be switched with "View as") */
  experience: Experience | null;
  available: Experience[];
  needsSwitcher: boolean;
  switchTo: (id: string) => void;
}

const Ctx = createContext<ExperienceState | null>(null);

/** Resolves role(s) → experience and lets users with roles in different families switch ("View as"). */
export function ExperienceProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [chosen, setChosen] = useState<string | null>(null);

  const value = useMemo<ExperienceState>(() => {
    const r = resolveExperience(user?.roles ?? []);
    const experience = r.available.find((e) => e.id === chosen) ?? r.primary;
    return {
      experience,
      available: r.available,
      needsSwitcher: r.needsSwitcher,
      switchTo: setChosen,
    };
  }, [user, chosen]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useExperience() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useExperience must be used inside <ExperienceProvider>');
  return v;
}
