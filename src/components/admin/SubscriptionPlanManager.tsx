import { useState } from 'react';
import { Crown, Plus, Edit3, Trash2, X, AlertCircle, Calendar, IndianRupee, ShoppingBag } from 'lucide-react';
import type { SubscriptionPlanAdminRequest, SubscriptionPlanAdminResponse } from '../../types';
import { adminApi } from '../../api/endpoints/admin.api';
import { useUIStore } from '../../store/useUIStore';
import { normalizeError } from '../../utils/errorHandler';

interface SubscriptionPlanManagerProps {
  plans: SubscriptionPlanAdminResponse[];
  onRefresh: () => void;
}

export function SubscriptionPlanManager({ plans, onRefresh }: SubscriptionPlanManagerProps) {
  const addToast = useUIStore((s) => s.addToast);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlanAdminResponse | null>(null);
  const [deletingPlanId, setDeletingPlanId] = useState<number | null>(null);

  const [planName, setPlanName] = useState('');
  const [durationInMonths, setDurationInMonths] = useState('1');
  const [planPrice, setPlanPrice] = useState('100');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const openCreateModal = () => {
    setEditingPlan(null);
    setPlanName('');
    setDurationInMonths('1');
    setPlanPrice('100');
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (plan: SubscriptionPlanAdminResponse) => {
    setEditingPlan(plan);
    setPlanName(plan.planName);
    setDurationInMonths(String(plan.durationInMonths));
    setPlanPrice(String(plan.planPrice));
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = planName.trim();
    const duration = Number(durationInMonths);
    const price = Number(planPrice);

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

    const payload: SubscriptionPlanAdminRequest = {
      planName: trimmedName,
      durationInMonths: duration,
      planPrice: price,
    };

    setIsSubmitting(true);
    setFormError(null);
    try {
      if (editingPlan) {
        await adminApi.updateSubscriptionPlan(editingPlan.subscriptionPlanId, payload);
        addToast(`Updated plan "${trimmedName}".`, 'success');
      } else {
        await adminApi.addSubscriptionPlan(payload);
        addToast(`Created plan "${trimmedName}".`, 'success');
      }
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
      addToast('Subscription plan deleted.', 'success');
      onRefresh();
    } catch (err) {
      addToast(normalizeError(err).message, 'error');
    } finally {
      setDeletingPlanId(null);
    }
  };

  return (
    <div className="flex flex-col gap-6 font-inter">
      {/* Header Row */}
      <div className="bg-cream-card rounded-2xl p-5 border border-black/5 dark:border-white/5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center shrink-0">
            <Crown size={22} />
          </div>
          <div>
            <h2 className="font-bricolage text-lg font-bold text-ink m-0">
              Subscription Plans ({plans.length})
            </h2>
            <p className="text-xs text-ink-soft m-0">
              Create and manage database-driven Razorpay subscription tiers (1–6 months, ₹100+ min).
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs text-white bg-orange-500 hover:bg-orange-600 shadow-sm transition-all cursor-pointer border-none shrink-0"
        >
          <Plus size={15} />
          Add Subscription Plan
        </button>
      </div>

      {/* Plans Grid */}
      {plans.length === 0 ? (
        <div className="bg-cream-card rounded-3xl p-12 text-center border border-black/5 dark:border-white/5 text-sm text-ink-soft">
          No subscription plans configured yet. Click &ldquo;Add Subscription Plan&rdquo; to create one.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {plans.map((plan) => (
            <div
              key={plan.subscriptionPlanId}
              className="bg-cream-card rounded-2xl p-5 border border-black/5 dark:border-white/10 shadow-sm flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-mono text-[11px] font-bold text-ink-soft">
                      PLAN #{plan.subscriptionPlanId}
                    </span>
                    <h3 className="font-bricolage text-xl font-bold text-ink m-0 mt-0.5">
                      {plan.planName}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(plan)}
                      className="p-2 rounded-lg text-blue-500 hover:bg-blue-500/10 transition-colors border-none bg-transparent cursor-pointer"
                      title="Edit plan"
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

                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="font-bricolage text-3xl font-extrabold text-ink">
                    ₹{plan.planPrice}
                  </span>
                  <span className="text-xs font-semibold text-ink-soft">
                    / {plan.durationInMonths} {plan.durationInMonths === 1 ? 'month' : 'months'}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-black/5 dark:border-white/10 flex items-center justify-between text-xs text-ink-soft">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Calendar size={13} className="text-orange-500" />
                  {plan.durationInMonths} mo duration
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <ShoppingBag size={13} className="text-emerald-500" />
                  {plan.orderCount ?? 0} orders
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-cream-card rounded-3xl p-6 sm:p-7 max-w-md w-full border border-black/10 dark:border-white/10 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bricolage text-xl font-bold text-ink m-0">
                {editingPlan ? 'Edit Subscription Plan' : 'Add Subscription Plan'}
              </h3>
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

            <form onSubmit={handleSave} className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-ink-soft">
                  Plan Name <span className="text-orange-500">*</span>
                </label>
                <input
                  type="text"
                  value={planName}
                  onChange={(e) => setPlanName(e.target.value)}
                  placeholder="e.g. Go Further"
                  maxLength={60}
                  required
                  className="w-full bg-cream rounded-xl py-2.5 px-4 text-sm text-ink border border-black/10 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-orange-500/40"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-ink-soft">
                    Duration (Months, 1–6)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={6}
                    step={1}
                    value={durationInMonths}
                    onChange={(e) => setDurationInMonths(e.target.value)}
                    required
                    className="w-full bg-cream rounded-xl py-2.5 px-4 text-sm text-ink border border-black/10 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-orange-500/40"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-ink-soft flex items-center gap-1">
                    <IndianRupee size={12} /> Price (Min 100)
                  </label>
                  <input
                    type="number"
                    min={100}
                    step="1"
                    value={planPrice}
                    onChange={(e) => setPlanPrice(e.target.value)}
                    required
                    className="w-full bg-cream rounded-xl py-2.5 px-4 text-sm text-ink border border-black/10 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-orange-500/40"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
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

      {/* Delete Confirmation Modal */}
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
    </div>
  );
}
