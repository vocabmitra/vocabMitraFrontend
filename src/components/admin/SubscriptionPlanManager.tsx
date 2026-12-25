import { useMemo, useState } from 'react';
import {
  Crown,
  Plus,
  Edit3,
  Trash2,
  X,
  AlertCircle,
  Calendar,
  IndianRupee,
  ShoppingBag,
  Eye,
  EyeOff,
  RotateCcw,
  Check,
  Sparkles,
  TrendingUp,
  Layers,
  Sliders,
  Coins,
} from 'lucide-react';
import type { SubscriptionPlanAdminRequest, SubscriptionPlanAdminResponse } from '../../types';
import { adminApi } from '../../api/endpoints/admin.api';
import { useUIStore } from '../../store/useUIStore';
import { useSubscriptionConfigStore } from '../../store/useSubscriptionConfigStore';
import { normalizeError } from '../../utils/errorHandler';
import { PricingPlansView } from '../subscription/PricingPlansView';

interface SubscriptionPlanManagerProps {
  plans: SubscriptionPlanAdminResponse[];
  onRefresh: () => void;
}

function getDefaultMetaForDuration(months: number) {
  if (months <= 1) {
    return {
      subtitle: 'Full mnemonics access.',
      ctaLabel: 'Choose Monthly',
      badgeText: '',
      isHighlighted: false,
      features: [
        'All vocabulary categories',
        'Mnemonics for every word',
        'Practice & revision sets',
        'Progress tracking',
      ],
    };
  }
  if (months <= 3) {
    return {
      subtitle: 'Consistency for better results.',
      ctaLabel: 'Choose Quarterly',
      badgeText: 'Most Popular',
      isHighlighted: true,
      features: [
        'All premium features',
        'Unlimited practice',
        'Revision & recall tools',
        'Priority updates',
        'Better value',
      ],
    };
  }
  return {
    subtitle: 'Long-term learning. Maximum value.',
    ctaLabel: months === 6 ? 'Choose Half-Yearly' : `Choose ${months} Months`,
    badgeText: '',
    isHighlighted: false,
    features: [
      'All premium features',
      'Unlimited practice',
      'Revision & recall tools',
      'Priority updates',
      'Best overall value',
    ],
  };
}

export function SubscriptionPlanManager({ plans, onRefresh }: SubscriptionPlanManagerProps) {
  const addToast = useUIStore((s) => s.addToast);
  const {
    freeTier,
    enableNudgeModal,
    planOverrides,
    setFreeTier,
    setEnableNudgeModal,
    setPlanOverride,
    removePlanOverride,
    resetDefaults,
  } = useSubscriptionConfigStore();

  // Plan Create/Edit Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlanAdminResponse | null>(null);
  const [deletingPlanId, setDeletingPlanId] = useState<number | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  // Quick inline price edit state: map planId -> draft string
  const [inlinePrices, setInlinePrices] = useState<Record<number, string>>({});
  const [savingInlineId, setSavingInlineId] = useState<number | null>(null);

  // Backend DTO form fields
  const [planName, setPlanName] = useState('');
  const [durationInMonths, setDurationInMonths] = useState('1');
  const [planPrice, setPlanPrice] = useState('100');
  const [referralPointsRequired, setReferralPointsRequired] = useState('50');

  // Presentation & Pricing Model override fields
  const [subtitle, setSubtitle] = useState('');
  const [referencePrice, setReferencePrice] = useState('');
  const [badgeText, setBadgeText] = useState('');
  const [isHighlighted, setIsHighlighted] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [ctaLabel, setCtaLabel] = useState('');
  const [featuresText, setFeaturesText] = useState('');

  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // KPI metrics
  const metrics = useMemo(() => {
    const visibleCount = plans.filter(
      (p) => planOverrides[p.subscriptionPlanId]?.isVisible !== false
    ).length;
    const totalOrders = plans.reduce((acc, p) => acc + (p.orderCount ?? 0), 0);
    const estRevenue = plans.reduce((acc, p) => acc + p.planPrice * (p.orderCount ?? 0), 0);
    const prices = plans.map((p) => p.planPrice);
    const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
    const maxPrice = prices.length > 0 ? Math.max(...prices) : 0;
    return { visibleCount, totalOrders, estRevenue, minPrice, maxPrice };
  }, [plans, planOverrides]);

  const openCreateModal = () => {
    setEditingPlan(null);
    setPlanName('');
    setDurationInMonths('1');
    setPlanPrice('100');
    setReferralPointsRequired('50');
    const defaults = getDefaultMetaForDuration(1);
    setSubtitle(defaults.subtitle);
    setReferencePrice('');
    setBadgeText(defaults.badgeText);
    setIsHighlighted(defaults.isHighlighted);
    setIsVisible(true);
    setCtaLabel(defaults.ctaLabel);
    setFeaturesText(defaults.features.join('\n'));
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (plan: SubscriptionPlanAdminResponse) => {
    const override = planOverrides[plan.subscriptionPlanId] ?? {};
    const defaults = getDefaultMetaForDuration(plan.durationInMonths);

    setEditingPlan(plan);
    setPlanName(plan.planName);
    setDurationInMonths(String(plan.durationInMonths));
    setPlanPrice(String(plan.planPrice));
    setReferralPointsRequired(String(plan.referralPointsRequired ?? 50));

    setSubtitle(override.subtitle ?? defaults.subtitle);
    setReferencePrice(
      override.referencePrice !== undefined && override.referencePrice !== null
        ? String(override.referencePrice)
        : ''
    );
    setBadgeText(override.badgeText ?? defaults.badgeText);
    setIsHighlighted(override.isHighlighted ?? defaults.isHighlighted);
    setIsVisible(override.isVisible !== false);
    setCtaLabel(override.ctaLabel ?? defaults.ctaLabel);
    setFeaturesText((override.features ?? defaults.features).join('\n'));

    setFormError(null);
    setIsModalOpen(true);
  };

  const handleQuickPriceSave = async (plan: SubscriptionPlanAdminResponse) => {
    const draft = inlinePrices[plan.subscriptionPlanId];
    if (draft === undefined) return;
    const numericPrice = Number(draft);
    if (Number.isNaN(numericPrice) || numericPrice < 100) {
      addToast('Plan price must be at least ₹100.', 'error');
      return;
    }

    setSavingInlineId(plan.subscriptionPlanId);
    try {
      await adminApi.updateSubscriptionPlan(plan.subscriptionPlanId, {
        planPrice: numericPrice,
      });
      addToast(`Updated "${plan.planName}" price to ₹${numericPrice}.`, 'success');
      setInlinePrices((prev) => {
        const next = { ...prev };
        delete next[plan.subscriptionPlanId];
        return next;
      });
      onRefresh();
    } catch (err) {
      addToast(normalizeError(err).message, 'error');
    } finally {
      setSavingInlineId(null);
    }
  };

  const handleToggleVisibility = (plan: SubscriptionPlanAdminResponse) => {
    const currentVisible = planOverrides[plan.subscriptionPlanId]?.isVisible !== false;
    setPlanOverride(plan.subscriptionPlanId, { isVisible: !currentVisible });
    addToast(
      currentVisible
        ? `"${plan.planName}" hidden from public /plans page.`
        : `"${plan.planName}" is now visible on /plans.`,
      'info'
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = planName.trim();
    const duration = Number(durationInMonths);
    const price = Number(planPrice);
    const pointsRequired = Number(referralPointsRequired);

    if (!trimmedName) {
      setFormError('Plan name is required.');
      return;
    }
    if (!Number.isInteger(duration) || duration < 1 || duration > 6) {
      setFormError('Duration must be a whole number between 1 and 6 months.');
      return;
    }
    if (Number.isNaN(price) || price < 100) {
      setFormError('Plan price must be at least ₹100.');
      return;
    }
    if (!Number.isInteger(pointsRequired) || pointsRequired < 50) {
      setFormError('Referral points required must be a whole number of at least 50.');
      return;
    }

    const parsedRef = referencePrice.trim() ? Number(referencePrice) : null;
    if (parsedRef !== null && (Number.isNaN(parsedRef) || parsedRef <= 0)) {
      setFormError('Strikethrough reference price must be a positive number.');
      return;
    }

    const parsedFeatures = featuresText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const payload: SubscriptionPlanAdminRequest = {
      planName: trimmedName,
      durationInMonths: duration,
      planPrice: price,
      referralPointsRequired: pointsRequired,
    };

    setIsSubmitting(true);
    setFormError(null);
    try {
      let savedId: number;
      if (editingPlan) {
        const updated = await adminApi.updateSubscriptionPlan(
          editingPlan.subscriptionPlanId,
          payload
        );
        savedId = updated.subscriptionPlanId ?? editingPlan.subscriptionPlanId;
        addToast(`Updated plan "${trimmedName}".`, 'success');
      } else {
        const created = await adminApi.addSubscriptionPlan(payload);
        savedId = created.subscriptionPlanId;
        addToast(`Created plan "${trimmedName}".`, 'success');
      }

      setPlanOverride(savedId, {
        subtitle: subtitle.trim() || undefined,
        referencePrice: parsedRef,
        badgeText: badgeText.trim(),
        isHighlighted,
        isVisible,
        ctaLabel: ctaLabel.trim() || undefined,
        features: parsedFeatures.length > 0 ? parsedFeatures : undefined,
      });

      setIsModalOpen(false);
      onRefresh();
    } catch (err) {
      setFormError(normalizeError(err).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingPlanId) return;
    try {
      await adminApi.deleteSubscriptionPlan(deletingPlanId);
      removePlanOverride(deletingPlanId);
      addToast('Subscription plan deleted.', 'success');
      onRefresh();
    } catch (err) {
      addToast(normalizeError(err).message, 'error');
    } finally {
      setDeletingPlanId(null);
    }
  };

  const sortedPlans = useMemo(
    () => [...plans].sort((a, b) => a.durationInMonths - b.durationInMonths),
    [plans]
  );

  return (
    <div className="flex flex-col gap-6 font-inter">
      {/* ─── Header Row ─── */}
      <div className="bg-cream-card rounded-2xl p-5 border border-black/5 dark:border-white/5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center shrink-0">
            <Crown size={22} />
          </div>
          <div>
            <h2 className="font-bricolage text-lg font-bold text-ink m-0">
              Pricing &amp; Subscription Models
            </h2>
            <p className="text-xs text-ink-soft m-0">
              Control live Razorpay plan pricing, duration tiers (1–6 months), discount badges, and free-tier rules.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => setIsPreviewOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl font-bold text-xs text-ink bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 transition-all cursor-pointer border-none"
          >
            <Eye size={14} />
            Preview /plans
          </button>

          <button
            type="button"
            onClick={() => {
              resetDefaults();
              addToast('Reset pricing presentation overrides to defaults.', 'info');
            }}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl font-semibold text-xs text-ink-soft hover:text-ink bg-black/5 dark:bg-white/5 hover:bg-black/10 transition-all cursor-pointer border-none"
          >
            <RotateCcw size={14} />
            Reset Display
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs text-white bg-orange-500 hover:bg-orange-600 shadow-sm transition-all cursor-pointer border-none shrink-0"
          >
            <Plus size={15} />
            Add Plan
          </button>
        </div>
      </div>

      {/* ─── Subscription KPI Strip ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-cream-card rounded-2xl p-4 border border-black/5 dark:border-white/5 shadow-xs flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center shrink-0">
            <Layers size={18} />
          </div>
          <div>
            <div className="text-[11px] font-semibold text-ink-soft">Active Plans</div>
            <div className="font-bricolage text-xl font-bold text-ink">
              {metrics.visibleCount} / {plans.length}
            </div>
          </div>
        </div>

        <div className="bg-cream-card rounded-2xl p-4 border border-black/5 dark:border-white/5 shadow-xs flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
            <ShoppingBag size={18} />
          </div>
          <div>
            <div className="text-[11px] font-semibold text-ink-soft">Total Orders</div>
            <div className="font-bricolage text-xl font-bold text-ink">{metrics.totalOrders}</div>
          </div>
        </div>

        <div className="bg-cream-card rounded-2xl p-4 border border-black/5 dark:border-white/5 shadow-xs flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0">
            <TrendingUp size={18} />
          </div>
          <div>
            <div className="text-[11px] font-semibold text-ink-soft">Est. Revenue</div>
            <div className="font-bricolage text-xl font-bold text-ink">
              ₹{metrics.estRevenue.toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        <div className="bg-cream-card rounded-2xl p-4 border border-black/5 dark:border-white/5 shadow-xs flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center shrink-0">
            <IndianRupee size={18} />
          </div>
          <div>
            <div className="text-[11px] font-semibold text-ink-soft">Price Range</div>
            <div className="font-bricolage text-xl font-bold text-ink">
              {plans.length > 0 ? `₹${metrics.minPrice}–₹${metrics.maxPrice}` : '—'}
            </div>
          </div>
        </div>
      </div>

      {/* ─── Paid Plans Grid with Quick Inline Price Editing ─── */}
      {sortedPlans.length === 0 ? (
        <div className="bg-cream-card rounded-3xl p-12 text-center border border-black/5 dark:border-white/5 text-sm text-ink-soft">
          No subscription plans configured yet. Click &ldquo;Add Plan&rdquo; to create one.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {sortedPlans.map((plan) => {
            const override = planOverrides[plan.subscriptionPlanId] ?? {};
            const defaults = getDefaultMetaForDuration(plan.durationInMonths);
            const isVisibleOnSite = override.isVisible !== false;
            const badge = override.badgeText ?? defaults.badgeText;
            const highlighted = override.isHighlighted ?? defaults.isHighlighted;
            const perMonth = Math.round(plan.planPrice / Math.max(1, plan.durationInMonths));
            const draftPrice = inlinePrices[plan.subscriptionPlanId];
            const isDirtyPrice =
              draftPrice !== undefined && Number(draftPrice) !== plan.planPrice;

            return (
              <div
                key={plan.subscriptionPlanId}
                className={`bg-cream-card rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4 border transition-all ${
                  highlighted
                    ? 'border-orange-500/60 ring-1 ring-orange-500/20'
                    : 'border-black/5 dark:border-white/10'
                } ${!isVisibleOnSite ? 'opacity-65' : ''}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-[11px] font-bold text-ink-soft">
                          #{plan.subscriptionPlanId}
                        </span>
                        {badge && (
                          <span className="px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-500 text-[10px] font-extrabold uppercase">
                            {badge}
                          </span>
                        )}
                        {!isVisibleOnSite && (
                          <span className="px-2 py-0.5 rounded-full bg-black/10 dark:bg-white/10 text-ink-soft text-[10px] font-bold uppercase">
                            Hidden
                          </span>
                        )}
                      </div>
                      <h3 className="font-bricolage text-xl font-bold text-ink m-0 mt-1">
                        {plan.planName}
                      </h3>
                      <p className="text-xs text-ink-soft m-0 mt-0.5">
                        {override.subtitle ?? defaults.subtitle}
                      </p>
                    </div>

                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleVisibility(plan)}
                        className="p-2 rounded-lg text-ink-soft hover:text-ink hover:bg-black/5 dark:hover:bg-white/5 transition-colors border-none bg-transparent cursor-pointer"
                        title={isVisibleOnSite ? 'Hide from /plans' : 'Show on /plans'}
                      >
                        {isVisibleOnSite ? <Eye size={15} /> : <EyeOff size={15} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(plan)}
                        className="p-2 rounded-lg text-blue-500 hover:bg-blue-500/10 transition-colors border-none bg-transparent cursor-pointer"
                        title="Edit plan & pricing model"
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingPlanId(plan.subscriptionPlanId)}
                        className="p-2 rounded-lg text-red-500 hover:bg-red-500/10 transition-colors border-none bg-transparent cursor-pointer"
                        title="Delete plan"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  {/* Quick Inline Price Control */}
                  <div className="mt-4 p-3 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/5 dark:border-white/5">
                    <div className="flex items-center justify-between text-[11px] font-bold text-ink-soft uppercase tracking-wider mb-1.5">
                      <span>Quick Price (₹)</span>
                      <span className="text-orange-500">₹{perMonth}/mo eff.</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1">
                        <IndianRupee
                          size={13}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft"
                        />
                        <input
                          type="number"
                          min={100}
                          step={1}
                          value={draftPrice ?? String(plan.planPrice)}
                          onChange={(e) =>
                            setInlinePrices((prev) => ({
                              ...prev,
                              [plan.subscriptionPlanId]: e.target.value,
                            }))
                          }
                          className="w-full bg-cream rounded-lg py-1.5 pl-7 pr-2.5 text-sm font-bricolage font-bold text-ink border border-black/10 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-orange-500/40"
                        />
                      </div>

                      {isDirtyPrice && (
                        <button
                          type="button"
                          disabled={savingInlineId === plan.subscriptionPlanId}
                          onClick={() => handleQuickPriceSave(plan)}
                          className="px-3 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold border-none cursor-pointer flex items-center gap-1 shrink-0 disabled:opacity-50"
                        >
                          <Check size={13} />
                          {savingInlineId === plan.subscriptionPlanId ? 'Saving' : 'Apply'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-black/5 dark:border-white/10 flex items-center justify-between gap-2 text-xs text-ink-soft flex-wrap">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Calendar size={13} className="text-orange-500" />
                    {plan.durationInMonths} {plan.durationInMonths === 1 ? 'month' : 'months'}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-orange-500">
                    <Coins size={13} />
                    {plan.referralPointsRequired ?? 50} pts
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <ShoppingBag size={13} className="text-emerald-500" />
                    {plan.orderCount ?? 0} orders
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ─── Subscription Model & Free Tier Controls ─── */}
      <div className="bg-cream-card rounded-2xl p-6 border border-black/5 dark:border-white/5 shadow-sm flex flex-col gap-5">
        <div className="flex items-center gap-3 border-b border-black/5 dark:border-white/10 pb-4">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center shrink-0">
            <Sliders size={18} />
          </div>
          <div>
            <h3 className="font-bricolage text-base font-bold text-ink m-0">
              Subscription Model &amp; Free Tier Controls
            </h3>
            <p className="text-xs text-ink-soft m-0">
              Configure the free tier card (&ldquo;{freeTier.title}&rdquo;) and conversion nudge modal shown on the Plans page.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Toggles */}
          <div className="space-y-3">
            <label className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/5 dark:border-white/10 cursor-pointer">
              <div>
                <div className="text-xs font-bold text-ink">Show Free Tier Card (&ldquo;Feel It&rdquo; — ₹0)</div>
                <div className="text-[11px] text-ink-soft">
                  Displays the ₹0 starter tier alongside paid subscription plans on /plans
                </div>
              </div>
              <input
                type="checkbox"
                checked={freeTier.enabled}
                onChange={(e) => setFreeTier({ enabled: e.target.checked })}
                className="w-4 h-4 accent-orange-500 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/5 dark:border-white/10 cursor-pointer">
              <div>
                <div className="text-xs font-bold text-ink">Enable Retention Nudge Modal</div>
                <div className="text-[11px] text-ink-soft">
                  Shows the &ldquo;Don&apos;t let a vocabulary gap...&rdquo; modal when users dismiss checkout or pick Free
                </div>
              </div>
              <input
                type="checkbox"
                checked={enableNudgeModal}
                onChange={(e) => setEnableNudgeModal(e.target.checked)}
                className="w-4 h-4 accent-orange-500 cursor-pointer"
              />
            </label>

            <div className="p-3.5 rounded-xl bg-orange-500/5 border border-orange-500/15 flex items-start gap-2.5 text-[11.5px] text-ink-soft leading-relaxed">
              <Sparkles size={15} className="text-orange-500 shrink-0 mt-0.5" />
              <span>
                To control which words require a subscription, use the <strong>PRO / FREE</strong> toggle in the{' '}
                <strong>Vocabulary Library</strong> tab.
              </span>
            </div>
          </div>

          {/* Free Tier Copy Editor */}
          <div className={`space-y-3 transition-opacity ${freeTier.enabled ? 'opacity-100' : 'opacity-45 pointer-events-none'}`}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-ink-soft">
                  Free Tier Title
                </label>
                <input
                  type="text"
                  value={freeTier.title}
                  onChange={(e) => setFreeTier({ title: e.target.value })}
                  className="bg-cream rounded-xl py-2 px-3 text-xs font-semibold text-ink border border-black/10 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-orange-500/40"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-ink-soft">
                  Free Tier Button Text
                </label>
                <input
                  type="text"
                  value={freeTier.ctaLabel}
                  onChange={(e) => setFreeTier({ ctaLabel: e.target.value })}
                  className="bg-cream rounded-xl py-2 px-3 text-xs font-semibold text-ink border border-black/10 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-orange-500/40"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-ink-soft">
                Free Tier Subtitle
              </label>
              <input
                type="text"
                value={freeTier.subtitle}
                onChange={(e) => setFreeTier({ subtitle: e.target.value })}
                className="bg-cream rounded-xl py-2 px-3 text-xs text-ink border border-black/10 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-orange-500/40"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-ink-soft">
                Free Tier Features (one per line)
              </label>
              <textarea
                rows={3}
                value={freeTier.features.join('\n')}
                onChange={(e) =>
                  setFreeTier({
                    features: e.target.value
                      .split('\n')
                      .map((l) => l.trim())
                      .filter(Boolean),
                  })
                }
                className="bg-cream rounded-xl py-2 px-3 text-xs text-ink border border-black/10 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-orange-500/40 resize-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ─── Add / Edit Plan & Pricing Model Modal ─── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-cream-card rounded-3xl p-6 sm:p-7 max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-black/10 dark:border-white/10 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-bricolage text-xl font-bold text-ink m-0">
                  {editingPlan ? `Edit Plan #${editingPlan.subscriptionPlanId}` : 'Add Subscription Plan'}
                </h3>
                <p className="text-xs text-ink-soft m-0 mt-0.5">
                  Configure backend pricing (saved to database) and storefront presentation.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-ink-soft hover:text-ink bg-black/5 dark:bg-white/5 border-none cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
                <AlertCircle size={15} className="shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-5">
              {/* Backend Database Pricing Section */}
              <div className="p-4 rounded-2xl bg-black/[0.03] dark:bg-white/[0.03] border border-black/5 dark:border-white/10 space-y-4">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-orange-500">
                  Core Plan &amp; Pricing (Backend Database)
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="sm:col-span-1 flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-ink-soft">
                      Plan Name <span className="text-orange-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={planName}
                      onChange={(e) => setPlanName(e.target.value)}
                      placeholder="e.g. Go Further"
                      maxLength={60}
                      required
                      className="w-full bg-cream rounded-xl py-2.5 px-3.5 text-sm text-ink border border-black/10 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-orange-500/40"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-ink-soft">
                      Duration (1–6 Months)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={6}
                      step={1}
                      value={durationInMonths}
                      onChange={(e) => setDurationInMonths(e.target.value)}
                      required
                      className="w-full bg-cream rounded-xl py-2.5 px-3.5 text-sm text-ink border border-black/10 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-orange-500/40"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-ink-soft">
                      Price ₹ (Min 100)
                    </label>
                    <input
                      type="number"
                      min={100}
                      step="1"
                      value={planPrice}
                      onChange={(e) => setPlanPrice(e.target.value)}
                      required
                      className="w-full bg-cream rounded-xl py-2.5 px-3.5 text-sm text-ink border border-black/10 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-orange-500/40"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-ink-soft">
                      Referral Points (Min 50)
                    </label>
                    <input
                      type="number"
                      min={50}
                      step={1}
                      value={referralPointsRequired}
                      onChange={(e) => setReferralPointsRequired(e.target.value)}
                      required
                      className="w-full bg-cream rounded-xl py-2.5 px-3.5 text-sm text-ink border border-black/10 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-orange-500/40"
                    />
                  </div>
                </div>
              </div>

              {/* Storefront Display & Discount Controls */}
              <div className="p-4 rounded-2xl bg-black/[0.03] dark:bg-white/[0.03] border border-black/5 dark:border-white/10 space-y-4">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-purple-500">
                  Storefront Display &amp; Pricing Model
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-ink-soft">Subtitle</label>
                    <input
                      type="text"
                      value={subtitle}
                      onChange={(e) => setSubtitle(e.target.value)}
                      placeholder="e.g. Consistency for better results."
                      className="w-full bg-cream rounded-xl py-2 px-3.5 text-xs text-ink border border-black/10 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-orange-500/40"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-ink-soft">CTA Button Label</label>
                    <input
                      type="text"
                      value={ctaLabel}
                      onChange={(e) => setCtaLabel(e.target.value)}
                      placeholder="e.g. Choose Quarterly"
                      className="w-full bg-cream rounded-xl py-2 px-3.5 text-xs text-ink border border-black/10 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-orange-500/40"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-ink-soft">
                      Strikethrough Price ₹ (Optional for % OFF)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={referencePrice}
                      onChange={(e) => setReferencePrice(e.target.value)}
                      placeholder="Leave blank for auto calculation"
                      className="w-full bg-cream rounded-xl py-2 px-3.5 text-xs text-ink border border-black/10 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-orange-500/40"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-ink-soft">
                      Top Badge Text (Optional)
                    </label>
                    <input
                      type="text"
                      value={badgeText}
                      onChange={(e) => setBadgeText(e.target.value)}
                      placeholder="e.g. Most Popular"
                      className="w-full bg-cream rounded-xl py-2 px-3.5 text-xs text-ink border border-black/10 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-orange-500/40"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-ink-soft">
                    Included Features (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={featuresText}
                    onChange={(e) => setFeaturesText(e.target.value)}
                    className="w-full bg-cream rounded-xl py-2 px-3.5 text-xs text-ink border border-black/10 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-orange-500/40 resize-none"
                  />
                </div>

                <div className="flex flex-wrap gap-4 pt-1">
                  <label className="flex items-center gap-2 text-xs font-semibold text-ink cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isHighlighted}
                      onChange={(e) => setIsHighlighted(e.target.checked)}
                      className="w-4 h-4 accent-orange-500 cursor-pointer"
                    />
                    Highlight as Featured Plan
                  </label>

                  <label className="flex items-center gap-2 text-xs font-semibold text-ink cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isVisible}
                      onChange={(e) => setIsVisible(e.target.checked)}
                      className="w-4 h-4 accent-orange-500 cursor-pointer"
                    />
                    Visible on /plans
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-ink-soft bg-black/5 dark:bg-white/5 border-none cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-orange-500 hover:bg-orange-600 border-none cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving…' : editingPlan ? 'Save Changes' : 'Create Plan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── Delete Confirmation Modal ─── */}
      {deletingPlanId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-cream-card rounded-2xl p-6 max-w-sm w-full border border-black/10 dark:border-white/10 shadow-2xl">
            <h3 className="font-bricolage text-lg font-bold text-ink mb-2">Delete Subscription Plan</h3>
            <p className="text-xs text-ink-soft mb-6 leading-relaxed">
              Are you sure you want to delete plan #{deletingPlanId}? Existing active subscriptions will not be revoked, but new purchases will stop.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingPlanId(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-ink-soft bg-black/5 dark:bg-white/5 border-none cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-red-500 hover:bg-red-600 border-none cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Live Storefront Preview Modal ─── */}
      {isPreviewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsPreviewOpen(false);
          }}
        >
          <div className="relative w-full max-w-6xl max-h-[92vh] overflow-y-auto rounded-3xl bg-cream p-6 sm:p-8 border border-black/10 dark:border-white/10 shadow-2xl">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-black/10 dark:border-white/10">
              <span className="text-xs font-bold uppercase tracking-wider text-orange-500">
                Admin Live Storefront Preview (/plans)
              </span>
              <button
                type="button"
                onClick={() => setIsPreviewOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-ink-soft hover:text-ink bg-black/5 dark:bg-white/5 border-none cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <PricingPlansView
              overridePlans={plans.map((p) => ({
                subscriptionPlanId: p.subscriptionPlanId,
                planName: p.planName,
                durationInMonths: p.durationInMonths,
                planPrice: p.planPrice,
                referralPointsRequired: p.referralPointsRequired ?? 50,
              }))}
            />
          </div>
        </div>
      )}
    </div>
  );
}
