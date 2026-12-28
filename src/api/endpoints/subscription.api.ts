import axiosInstance from '../axiosInstance';
import type {
  SubscriptionPlanUserResponse,
  SubscriptionOrderResponse,
  SubscriptionPaymentVerification,
  PaymentVerificationResponse,
} from '../../types';
import { ENABLE_MOCK_DATA } from '../../utils/constants';
import { logger } from '../../utils/logger';
import { getMockSubscriptionPlans } from '../mock/fixtures/subscriptionFixtures';

const SUBSCRIPTION_BASE = '/subscription';

export const subscriptionApi = {
  /**
   * Fetch public subscription plans.
   * GET /subscription/public?page=0&size=10
   */
  getPublicPlans: async (
    page = 0,
    size = 10
  ): Promise<SubscriptionPlanUserResponse[]> => {
    try {
      const res = await axiosInstance.get<
        | SubscriptionPlanUserResponse[]
        | { data?: SubscriptionPlanUserResponse[]; content?: SubscriptionPlanUserResponse[] }
      >(`${SUBSCRIPTION_BASE}/public`, {
        params: { page, size },
      });

      const raw = res.data;
      const list = Array.isArray(raw)
        ? raw
        : Array.isArray(raw?.data)
        ? raw.data
        : Array.isArray(raw?.content)
        ? raw.content
        : [];

      return list.map((item) => ({
        subscriptionPlanId: Number(item.subscriptionPlanId),
        planName: String(item.planName || ''),
        durationInMonths: Number(item.durationInMonths),
        planPrice: Number(item.planPrice),
        referralPointsRequired: Number(item.referralPointsRequired ?? 0),
      }));
    } catch (err) {
      if (ENABLE_MOCK_DATA) {
        logger.warn('[subscriptionApi] GET /subscription/public failed, using fallback plans:', err);
        return getMockSubscriptionPlans().map((p) => ({
          subscriptionPlanId: p.subscriptionPlanId,
          planName: p.planName,
          durationInMonths: p.durationInMonths,
          planPrice: p.planPrice,
          referralPointsRequired: Number(p.referralPointsRequired ?? 0),
        }));
      }
      throw err;
    }
  },

  /**
   * Create (or reuse existing CREATED) Razorpay order on backend.
   * POST /subscription/private/create-order
   */
  createOrder: async (
    subscriptionPlanId: number
  ): Promise<SubscriptionOrderResponse> => {
    const res = await axiosInstance.post<
      SubscriptionOrderResponse | { data?: SubscriptionOrderResponse }
    >(`${SUBSCRIPTION_BASE}/private/create-order`, { subscriptionPlanId });

    const raw = res.data;
    if (raw && 'data' in raw && raw.data) {
      return raw.data;
    }
    return raw as SubscriptionOrderResponse;
  },

  /**
   * Verify Razorpay signature and upgrade user role to SUBSCRIBED_USER.
   * POST /subscription/private/verify-payment
   */
  verifyPayment: async (
    payload: SubscriptionPaymentVerification
  ): Promise<PaymentVerificationResponse> => {
    const res = await axiosInstance.post<
      PaymentVerificationResponse | { data?: PaymentVerificationResponse }
    >(`${SUBSCRIPTION_BASE}/private/verify-payment`, payload);

    const raw = res.data;
    if (raw && 'data' in raw && raw.data) {
      return raw.data;
    }
    return raw as PaymentVerificationResponse;
  },

  /**
   * Claim a subscription plan using earned referral points.
   * POST /user/public/claimReferralPoint
   */
  claimPlanByReferralPoints: async (
    subscriptionPlanId: number
  ): Promise<PaymentVerificationResponse> => {
    const res = await axiosInstance.post<
      PaymentVerificationResponse | { data?: PaymentVerificationResponse }
    >('/user/public/claimReferralPoint', { subscriptionPlanId });

    const raw = res.data;
    if (raw && 'data' in raw && raw.data) {
      return raw.data;
    }
    return raw as PaymentVerificationResponse;
  },
};
