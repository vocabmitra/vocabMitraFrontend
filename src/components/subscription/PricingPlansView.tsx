import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Check, Crown, Infinity as InfinityIcon, BookOpen, Sprout, Loader2, Sparkles, Calendar, Coins } from 'lucide-react';
import { subscriptionApi } from '../../api/endpoints/subscription.api';
import { authApi } from '../../api/endpoints/auth.api';
import { useAuthStore } from '../../store/useAuthStore';
import { useUIStore } from '../../store/useUIStore';
import { RAZORPAY_KEY_ID } from '../../utils/constants';
import { loadRazorpayScript } from '../../utils/razorpay';
import { normalizeError } from '../../utils/errorHandler';
import { logger } from '../../utils/logger';
import {
  isAdminRole,
  isSubscribedRole,
  type SubscriptionPlanUserResponse,
  type PaymentVerificationResponse,
} from '../../types';
import {
  useSubscriptionConfigStore,
  type PlanDisplayOverride,
} from '../../store/useSubscriptionConfigStore';
import { SubscriptionNudgeModal } from './SubscriptionNudgeModal';

interface PricingPlansViewProps {
  overridePlans?: SubscriptionPlanUserResponse[];
}

interface TierPresentation {
  subtitle: string;
  ctaLabel: string;
  features: string[];
  popular?: boolean;
  waveFillClass: string;
  borderClass: string;
  ctaClass: string;
  iconType: 'sprout' | 'book' | 'crown' | 'infinity';
  referencePrice?: number;
}

function getTierPresentation(
  plan: SubscriptionPlanUserResponse,
  monthlyBaseline: number,
  override?: PlanDisplayOverride
): TierPresentation {
  const months = plan.durationInMonths;
  let base: TierPresentation;

  if (months <= 1) {
    base = {
      subtitle: 'Full mnemonics access.',
      ctaLabel: 'Choose Monthly',
      features: [
        'All vocabulary categories',
        'Mnemonics for every word',
        'Practice & revision sets',
        'Progress tracking',
      ],
      waveFillClass: 'fill-[#ede9fe] dark:fill-purple-500/15',
      borderClass: 'border-[#e9d5ff]/80 dark:border-purple-500/25',
      ctaClass:
        'bg-white dark:bg-[#222226] text-[#0f172a] dark:text-[#f8fafc] border border-black/15 dark:border-white/15 hover:bg-purple-50 dark:hover:bg-purple-500/15',
      iconType: 'book',
      referencePrice: plan.planPrice < 197 ? 197 : undefined,
    };
  } else if (months <= 3) {
    const baseline = monthlyBaseline * months;
    base = {
      subtitle: 'Consistency for better results.',
      ctaLabel: 'Choose Quarterly',
      popular: true,
      features: [
        'All premium features',
        'Unlimited practice',
        'Revision & recall tools',
        'Priority updates',
        'Better value',
      ],
      waveFillClass: 'fill-[#ffedd5] dark:fill-orange-500/20',
      borderClass:
        'border-2 border-[#f97316] shadow-[0_14px_40px_rgba(249,115,22,0.16)] dark:shadow-[0_14px_40px_rgba(249,115,22,0.22)]',
      ctaClass:
        'bg-gradient-to-r from-[#ff7a1a] to-[#ea580c] text-white border-none shadow-[0_8px_20px_rgba(234,88,12,0.35)] hover:from-[#f97316] hover:to-[#d94c08]',
      iconType: 'crown',
      referencePrice: baseline > plan.planPrice ? baseline : undefined,
    };
  } else {
    const baseline = monthlyBaseline * months;
    base = {
      subtitle: 'Long-term learning. Maximum value.',
      ctaLabel: months === 6 ? 'Choose Half-Yearly' : `Choose ${months} Months`,
      features: [
        'All premium features',
        'Unlimited practice',
        'Revision & recall tools',
        'Priority updates',
        'Best overall value',
      ],
      waveFillClass: 'fill-[#fef3c7] dark:fill-amber-500/15',
      borderClass: 'border-[#fde68a]/80 dark:border-amber-500/25',
      ctaClass:
        'bg-white dark:bg-[#222226] text-[#0f172a] dark:text-[#f8fafc] border border-black/15 dark:border-white/15 hover:bg-amber-50 dark:hover:bg-amber-500/15',
      iconType: 'infinity',
      referencePrice: baseline > plan.planPrice ? baseline : undefined,
    };
  }

  const isHighlighted = override?.isHighlighted ?? Boolean(base.popular);
  const badgeText =
    override?.badgeText !== undefined
      ? override.badgeText
      : base.popular
      ? 'Most Popular'
      : '';

  return {
    ...base,
    subtitle: override?.subtitle || base.subtitle,
    ctaLabel: override?.ctaLabel || base.ctaLabel,
    features:
      override?.features && override.features.length > 0
        ? override.features
        : base.features,
    popular: Boolean(badgeText),
    waveFillClass: isHighlighted
      ? 'fill-[#ffedd5] dark:fill-orange-500/20'
      : base.waveFillClass,
    borderClass: isHighlighted
      ? 'border-2 border-[#f97316] shadow-[0_14px_40px_rgba(249,115,22,0.16)] dark:shadow-[0_14px_40px_rgba(249,115,22,0.22)]'
      : 'border border-black/10 dark:border-white/10',
    ctaClass: isHighlighted
      ? 'bg-gradient-to-r from-[#ff7a1a] to-[#ea580c] text-white border-none shadow-[0_8px_20px_rgba(234,88,12,0.35)] hover:from-[#f97316] hover:to-[#d94c08]'
      : base.ctaClass,
    referencePrice:
      override?.referencePrice !== undefined
        ? override.referencePrice ?? undefined
        : base.referencePrice,
  };
}

function TierIcon({ type }: { type: TierPresentation['iconType'] }) {
  if (type === 'sprout') {
    return (
      <div className="w-14 h-14 rounded-2xl bg-emerald-100/80 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-3 shadow-2xs">
        <Sprout size={30} strokeWidth={2.2} />
      </div>
    );
  }
  if (type === 'book') {
    return (
      <div className="w-14 h-14 rounded-2xl bg-orange-100/80 dark:bg-orange-500/15 text-orange-600 dark:text-orange-400 flex items-center justify-center mx-auto mb-3 shadow-2xs">
        <BookOpen size={30} strokeWidth={2.2} />
      </div>
    );
  }
  if (type === 'crown') {
    return (
      <div className="w-14 h-14 rounded-2xl bg-amber-100 dark:bg-amber-500/20 text-amber-500 dark:text-amber-400 flex items-center justify-center mx-auto mb-3 shadow-2xs">
        <Crown size={30} strokeWidth={2.2} className="fill-amber-400/50" />
      </div>
    );
  }
  return (
    <div className="w-14 h-14 rounded-2xl bg-amber-100/80 dark:bg-amber-500/15 text-amber-500 dark:text-amber-400 flex items-center justify-center mx-auto mb-3 shadow-2xs">
      <InfinityIcon size={32} strokeWidth={2.4} />
    </div>
  );
}

export function PricingPlansView({ overridePlans }: PricingPlansViewProps = {}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, profile, isAuthenticated, token, subscriptionEndDate, upgradeSubscription, setProfile } =
    useAuthStore();
  const addToast = useUIStore((s) => s.addToast);
  const { freeTier, enableNudgeModal, planOverrides } = useSubscriptionConfigStore();

  const [fetchedPlans, setFetchedPlans] = useState<SubscriptionPlanUserResponse[]>([]);
  const [isLoading, setIsLoading] = useState(!overridePlans);
  const [processingPlanId, setProcessingPlanId] = useState<number | null>(null);
  const [claimingPlanId, setClaimingPlanId] = useState<number | null>(null);
  const [showNudgeModal, setShowNudgeModal] = useState(false);

  const isLoggedIn = Boolean(isAuthenticated && token);
  const isSubscribed = isLoggedIn && isSubscribedRole(user?.role);
  const isAdmin = isLoggedIn && isAdminRole(user?.role);
  const userReferralPoints = profile?.referralPoint ?? 0;

  useEffect(() => {
    if (!isLoggedIn || isAdmin || overridePlans) return;
    authApi.getProfile().then(setProfile).catch(() => {});
  }, [isLoggedIn, isAdmin, overridePlans, setProfile]);

  useEffect(() => {
    if (overridePlans) {
      return;
    }
    let active = true;
    const loadPlans = async () => {
      setIsLoading(true);
      try {
        const fetched = await subscriptionApi.getPublicPlans(0, 10);
        if (!active) return;
        setFetchedPlans(fetched);
      } catch (err) {
        logger.error('[PricingPlansView] Failed to fetch subscription plans:', err);
        if (active) {
          addToast(normalizeError(err).message, 'error');
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };
    loadPlans();
    return () => {
      active = false;
    };
  }, [addToast, overridePlans]);

  const plans = useMemo(() => {
    const source = overridePlans ?? fetchedPlans;
    return [...source]
      .filter((p) => p.planPrice > 0 && planOverrides[p.subscriptionPlanId]?.isVisible !== false)
      .sort((a, b) => a.durationInMonths - b.durationInMonths);
  }, [overridePlans, fetchedPlans, planOverrides]);

  const monthlyBaseline = useMemo(() => {
    const oneMonth = plans.find((p) => p.durationInMonths === 1);
    if (oneMonth) return oneMonth.planPrice;
    if (plans.length > 0) {
      return Math.round(plans[0].planPrice / Math.max(1, plans[0].durationInMonths));
    }
    return 99;
  }, [plans]);

  const popularPlan = useMemo(
    () => plans.find((p) => p.durationInMonths === 3) ?? plans[Math.min(1, plans.length - 1)] ?? null,
    [plans]
  );

  const handleStartFree = () => {
    if (!isLoggedIn) {
      navigate('/auth', { state: { from: location } });
      return;
    }
    if (isSubscribed || !enableNudgeModal) {
      navigate('/vocabulary');
      return;
    }
    setShowNudgeModal(true);
  };

  const handleSubscriptionActivated = (
    verifyRes: PaymentVerificationResponse,
    fallbackSuccessMessage: string
  ) => {
    upgradeSubscription({
      jwt: verifyRes.jwt ?? undefined,
      role: verifyRes.role || 'SUBSCRIBED_USER',
      subscriptionEndDate: verifyRes.subscriptionEndDate ?? null,
    });
    authApi.getProfile().then(setProfile).catch(() => {});
    addToast(verifyRes.message || fallbackSuccessMessage, 'success');
    navigate('/profile');
  };

  const handleClaimWithPoints = async (plan: SubscriptionPlanUserResponse) => {
    if (!isLoggedIn) {
      addToast('Sign in to claim a plan with referral points!', 'info');
      navigate('/auth', { state: { from: location } });
      return;
    }

    if (isAdmin) {
      addToast('Admin accounts already have full access.', 'info');
      return;
    }

    setClaimingPlanId(plan.subscriptionPlanId);
    try {
      const claimRes = await subscriptionApi.claimPlanByReferralPoints(plan.subscriptionPlanId);
      if (!claimRes.verified) {
        addToast(
          claimRes.message || 'Insufficient referral points to claim this plan.',
          'error'
        );
        return;
      }

      handleSubscriptionActivated(
        claimRes,
        'Plan claimed with referral points! Welcome to Vocab Mitra Pro.'
      );
    } catch (err) {
      addToast(normalizeError(err).message, 'error');
    } finally {
      setClaimingPlanId(null);
    }
  };

  const handleSubscribe = async (plan: SubscriptionPlanUserResponse) => {
    if (!isLoggedIn) {
      addToast('Sign in to subscribe and unlock full mnemonics!', 'info');
      navigate('/auth', { state: { from: location } });
      return;
    }

    if (isAdmin) {
      addToast('Admin accounts already have full access.', 'info');
      return;
    }

    setProcessingPlanId(plan.subscriptionPlanId);

    try {
      const [orderData, sdkLoaded] = await Promise.all([
        subscriptionApi.createOrder(plan.subscriptionPlanId),
        loadRazorpayScript(),
      ]);

      if (!sdkLoaded || !window.Razorpay) {
        addToast('Failed to load Razorpay checkout. Please check your connection.', 'error');
        setProcessingPlanId(null);
        return;
      }

      const razorpayKey = orderData.keyId || orderData.razorpayKeyId || RAZORPAY_KEY_ID;
      if (!razorpayKey) {
        addToast(
          'Razorpay Key ID is missing. Set VITE_RAZORPAY_KEY_ID in your .env file.',
          'error'
        );
        setProcessingPlanId(null);
        return;
      }

      const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(' ').trim();

      const rzp = new window.Razorpay({
        key: razorpayKey,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'Vocab Mitra',
        description: orderData.plan || plan.planName,
        order_id: orderData.razorpayOrderId,
        prefill: {
          name: fullName || user?.username || undefined,
          email: user?.email || undefined,
        },
        theme: { color: '#ea580c' },
        handler: async (response) => {
          try {
            const verifyRes = await subscriptionApi.verifyPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              subscriptionPlanId: plan.subscriptionPlanId,
            });

            if (verifyRes.verified) {
              handleSubscriptionActivated(
                verifyRes,
                'Subscription activated! Welcome to Vocab Mitra Pro.'
              );
            } else {
              addToast(
                verifyRes.message || 'Payment verification failed. Contact support if charged.',
                'error'
              );
            }
          } catch (err) {
            addToast(normalizeError(err).message, 'error');
          } finally {
            setProcessingPlanId(null);
          }
        },
        modal: {
          ondismiss: () => {
            setProcessingPlanId(null);
            if (enableNudgeModal) {
              setShowNudgeModal(true);
            }
          },
        },
      });

      rzp.open();
    } catch (err) {
      addToast(normalizeError(err).message, 'error');
      setProcessingPlanId(null);
    }
  };

  const formattedEndDate = useMemo(() => {
    const raw = subscriptionEndDate || user?.subscriptionEndDate;
    if (!raw) return null;
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return null;
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }, [subscriptionEndDate, user?.subscriptionEndDate]);

  return (
    <div className="w-full max-w-[1220px] mx-auto pb-16">
      {/* ─── Hero Heading ─── */}
      <div className="text-center mb-10 pt-2">
        <h1 className="font-bricolage text-[clamp(28px,4vw,44px)] font-extrabold text-[#0f172a] dark:text-[#f8fafc] leading-tight tracking-tight m-0">
          Let Mnemonics Be Your{' '}
          <span className="inline-block px-3.5 py-0.5 rounded-2xl bg-[#fff1e6] dark:bg-orange-500/15 text-[#ea580c] dark:text-orange-400 italic">
            Unfair Advantage.
          </span>
        </h1>

        <div className="mt-4 inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white/90 dark:bg-[#18181b] border border-black/5 dark:border-white/10 shadow-xs text-[14px] sm:text-[15px] font-inter font-semibold text-[#334155] dark:text-[#e2e8f0]">
          <span aria-hidden="true">🎯</span>
          <span>Remember Tough Words Easily.</span>
          <span className="font-bold text-[#ea580c] dark:text-orange-400">Ace Your Exams.</span>
        </div>

        {/* Active Pro Banner */}
        {isSubscribed && (
          <div className="mt-5 max-w-xl mx-auto flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-400 font-inter text-xs sm:text-sm font-semibold">
            <Sparkles size={16} />
            <span>You have an active Vocab Mitra Pro subscription!</span>
            {formattedEndDate && (
              <span className="inline-flex items-center gap-1 opacity-85">
                · <Calendar size={13} /> Valid until {formattedEndDate}
              </span>
            )}
          </div>
        )}

        {/* Referral Points Balance Pill */}
        {isLoggedIn && !isAdmin && !overridePlans && (
          <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#fff1e6] dark:bg-orange-500/15 border border-[#fed7aa] dark:border-orange-500/25 text-[#ea580c] dark:text-orange-400 font-inter text-xs sm:text-sm font-bold">
            <Coins size={15} />
            <span>Available Referral Points: {userReferralPoints}</span>
          </div>
        )}
      </div>

      {/* ─── Pricing Grid ─── */}
      {isLoading && !overridePlans ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-[460px] rounded-[28px] bg-white/70 dark:bg-[#18181b] border border-black/5 dark:border-white/10 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 items-stretch pt-3">
          {/* Card 1: Free Tier ("Feel It") */}
          {freeTier.enabled && (
            <div className="relative flex flex-col justify-between rounded-[28px] bg-white dark:bg-[#18181b] border border-black/8 dark:border-white/10 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden">
              <div className="p-6 pb-8 flex flex-col flex-1 relative z-10">
                <TierIcon type="sprout" />
                <div className="text-center">
                  <h2 className="font-bricolage text-[24px] font-extrabold text-[#0f172a] dark:text-[#f8fafc] m-0">
                    {freeTier.title}
                  </h2>
                  <p className="font-inter text-[13px] text-[#64748b] dark:text-[#a1a1aa] mt-1 mb-5">
                    {freeTier.subtitle}
                  </p>

                  <div className="font-bricolage text-[40px] font-extrabold text-[#0f172a] dark:text-[#f8fafc] leading-none mb-6">
                    ₹0
                  </div>
                </div>

                <ul className="space-y-2.5 mb-7 flex-1 list-none p-0 m-0">
                  {freeTier.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 font-inter text-[13.5px] font-medium text-[#334155] dark:text-[#cbd5e1]"
                    >
                      <Check size={16} strokeWidth={2.8} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={handleStartFree}
                  className="w-full py-3 px-5 rounded-full font-bricolage text-[15px] font-bold text-[#0f172a] dark:text-[#f8fafc] bg-white dark:bg-[#222226] border border-black/15 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10 transition-all cursor-pointer"
                >
                  {freeTier.ctaLabel}
                </button>
              </div>

              <svg viewBox="0 0 320 34" preserveAspectRatio="none" className="w-full h-7 block pointer-events-none" aria-hidden="true">
                <path
                  d="M0,18 C90,36 210,0 320,20 L320,34 L0,34 Z"
                  className="fill-[#ffedd5]/80 dark:fill-orange-500/10"
                />
              </svg>
            </div>
          )}

          {/* Cards 2..N: Dynamic Paid Plans from Backend */}
          {plans.map((plan) => {
            const override = planOverrides[plan.subscriptionPlanId];
            const meta = getTierPresentation(plan, monthlyBaseline, override);
            const badgeText =
              override?.badgeText !== undefined
                ? override.badgeText
                : meta.popular
                ? 'Most Popular'
                : '';
            const isProcessing = processingPlanId === plan.subscriptionPlanId;
            const isClaiming = claimingPlanId === plan.subscriptionPlanId;
            const pointsRequired = plan.referralPointsRequired ?? 0;
            const hasPointsOption = pointsRequired > 0;
            const missingPoints = Math.max(0, pointsRequired - userReferralPoints);
            const hasInsufficientPoints = isLoggedIn && !isAdmin && missingPoints > 0;
            const isAnyBusy = processingPlanId !== null || claimingPlanId !== null;
            const savingsAmount = meta.referencePrice ? Math.max(0, meta.referencePrice - plan.planPrice) : 0;
            const savingsPct =
              meta.referencePrice && savingsAmount > 0
                ? Math.round((savingsAmount / meta.referencePrice) * 100)
                : 0;

            return (
              <div
                key={plan.subscriptionPlanId}
                className={`relative flex flex-col justify-between rounded-[28px] bg-white dark:bg-[#18181b] ${meta.borderClass} transition-all duration-300 hover:-translate-y-1 overflow-visible`}
              >
                {badgeText && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-gradient-to-r from-[#ff7a1a] to-[#ea580c] text-white font-inter text-[12px] font-bold shadow-md whitespace-nowrap">
                    <Crown size={13} className="fill-white" />
                    {badgeText}
                  </div>
                )}

                <div className="p-6 pt-7 pb-8 flex flex-col flex-1 relative z-10 overflow-hidden rounded-[28px]">
                  <TierIcon type={meta.iconType} />

                  <div className="text-center">
                    <h2 className="font-bricolage text-[24px] font-extrabold text-[#0f172a] dark:text-[#f8fafc] m-0">
                      {plan.planName}
                    </h2>
                    <p className="font-inter text-[13px] text-[#64748b] dark:text-[#a1a1aa] mt-1 mb-4">
                      {meta.subtitle}
                    </p>

                    <div className="flex items-baseline justify-center gap-1.5 flex-wrap mb-2">
                      {meta.referencePrice && (
                        <span className="font-inter text-[15px] font-semibold text-[#94a3b8] line-through">
                          ₹{meta.referencePrice}
                        </span>
                      )}
                      <span className="font-bricolage text-[36px] font-extrabold text-[#0f172a] dark:text-[#f8fafc] leading-none">
                        ₹{plan.planPrice}
                      </span>
                      <span className="font-inter text-[13px] font-semibold text-[#64748b] dark:text-[#a1a1aa]">
                        / {plan.durationInMonths === 1 ? 'month' : `${plan.durationInMonths} months`}
                      </span>
                    </div>

                    {savingsPct > 0 && (
                      <div className="inline-block px-3 py-1 rounded-full bg-[#dcfce7] dark:bg-emerald-500/15 text-[#15803d] dark:text-emerald-400 font-inter text-[11.5px] font-extrabold mb-2">
                        {plan.durationInMonths <= 1
                          ? `${savingsPct}% OFF`
                          : `Save ₹${savingsAmount} (${savingsPct}% OFF)`}
                      </div>
                    )}
                    {hasPointsOption && (
                      <div className="font-inter text-[12px] font-semibold text-[#ea580c] dark:text-orange-400 mb-3 flex items-center justify-center gap-1">
                        <Coins size={13} />
                        <span>or {pointsRequired} Referral Points</span>
                      </div>
                    )}
                    {savingsPct === 0 && !hasPointsOption && <div className="h-6 mb-2" />}
                  </div>

                  <ul className="space-y-2.5 mb-7 flex-1 list-none p-0 m-0">
                    {meta.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2.5 font-inter text-[13.5px] font-medium text-[#334155] dark:text-[#cbd5e1]"
                      >
                        <Check size={16} strokeWidth={2.8} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-col gap-2.5">
                    <button
                      type="button"
                      disabled={isAnyBusy}
                      onClick={() => handleSubscribe(plan)}
                      className={`w-full py-3 px-5 rounded-full font-bricolage text-[15px] font-bold transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-wait ${meta.ctaClass}`}
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          Opening Checkout…
                        </>
                      ) : isSubscribed ? (
                        'Extend Plan'
                      ) : (
                        meta.ctaLabel
                      )}
                    </button>

                    {hasPointsOption && (
                      <button
                        type="button"
                        disabled={isAnyBusy || hasInsufficientPoints}
                        title={
                          hasInsufficientPoints
                            ? `Need ${missingPoints} more referral points`
                            : `Claim with ${pointsRequired} referral points`
                        }
                        onClick={() => handleClaimWithPoints(plan)}
                        className="w-full py-2.5 px-4 rounded-full font-inter text-[13px] font-bold transition-all flex items-center justify-center gap-1.5 border border-[#fed7aa] dark:border-orange-500/30 bg-[#fff7ed] dark:bg-orange-500/10 text-[#ea580c] dark:text-orange-400 hover:bg-[#ffedd5] dark:hover:bg-orange-500/20 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
                      >
                        {isClaiming ? (
                          <>
                            <Loader2 size={14} className="animate-spin" />
                            Claiming…
                          </>
                        ) : hasInsufficientPoints ? (
                          <>
                            <Coins size={14} />
                            Need {missingPoints} more points
                          </>
                        ) : (
                          <>
                            <Coins size={14} />
                            Claim with Points
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>

                <svg
                  viewBox="0 0 320 34"
                  preserveAspectRatio="none"
                  className="w-full h-7 block pointer-events-none rounded-b-[28px]"
                  aria-hidden="true"
                >
                  <path
                    d="M0,18 C100,0 220,36 320,16 L320,34 L0,34 Z"
                    className={meta.waveFillClass}
                  />
                </svg>
              </div>
            );
          })}
        </div>
      )}

      {/* Retention / Exit Nudge Modal */}
      <SubscriptionNudgeModal
        isOpen={showNudgeModal}
        onClose={() => setShowNudgeModal(false)}
        onRiskIt={() => {
          setShowNudgeModal(false);
          navigate('/vocabulary');
        }}
        onLevelUp={() => {
          setShowNudgeModal(false);
          if (popularPlan) {
            handleSubscribe(popularPlan);
          }
        }}
      />
    </div>
  );
}
