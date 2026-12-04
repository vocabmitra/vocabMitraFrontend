import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface PlanDisplayOverride {
  subtitle?: string;
  referencePrice?: number | null; // Strikethrough MRP for discount display
  badgeText?: string;             // e.g. "Most Popular", "Best Value"
  isHighlighted?: boolean;        // Orange border + gradient CTA
  ctaLabel?: string;
  features?: string[];
  isVisible?: boolean;
}

export interface FreeTierConfig {
  enabled: boolean;
  title: string;
  subtitle: string;
  features: string[];
  ctaLabel: string;
}

interface SubscriptionConfigState {
  freeTier: FreeTierConfig;
  enableNudgeModal: boolean;
  planOverrides: Record<number, PlanDisplayOverride>;

  setFreeTier: (patch: Partial<FreeTierConfig>) => void;
  setEnableNudgeModal: (enabled: boolean) => void;
  setPlanOverride: (planId: number, override: PlanDisplayOverride) => void;
  removePlanOverride: (planId: number) => void;
  resetDefaults: () => void;
}

export const DEFAULT_FREE_TIER: FreeTierConfig = {
  enabled: true,
  title: 'Feel It',
  subtitle: 'Try the experience.',
  features: ['Limited word access', 'Sample mnemonics', 'Basic practice'],
  ctaLabel: 'Start Free',
};

export const useSubscriptionConfigStore = create<SubscriptionConfigState>()(
  persist(
    (set) => ({
      freeTier: { ...DEFAULT_FREE_TIER },
      enableNudgeModal: true,
      planOverrides: {},

      setFreeTier: (patch) =>
        set((state) => ({
          freeTier: { ...state.freeTier, ...patch },
        })),

      setEnableNudgeModal: (enabled) => set({ enableNudgeModal: enabled }),

      setPlanOverride: (planId, override) =>
        set((state) => ({
          planOverrides: {
            ...state.planOverrides,
            [planId]: {
              ...state.planOverrides[planId],
              ...override,
            },
          },
        })),

      removePlanOverride: (planId) =>
        set((state) => {
          const next = { ...state.planOverrides };
          delete next[planId];
          return { planOverrides: next };
        }),

      resetDefaults: () =>
        set({
          freeTier: { ...DEFAULT_FREE_TIER },
          enableNudgeModal: true,
          planOverrides: {},
        }),
    }),
    {
      name: 'vv-subscription-config',
    }
  )
);
