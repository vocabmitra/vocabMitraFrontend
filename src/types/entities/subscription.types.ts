import type { RoleType } from './user.types';

/** Public plan item returned by GET /subscription/public */
export interface SubscriptionPlanUserResponse {
  subscriptionPlanId: number;
  planName: string;
  durationInMonths: number;
  planPrice: number;
  referralPointsRequired: number;
}

/** Request payload for POST /subscription/private/create-order */
export interface SubscriptionRequest {
  subscriptionPlanId: number;
}

/** Order response returned by POST /subscription/private/create-order */
export interface SubscriptionOrderResponse {
  razorpayOrderId: string;
  amount: number; // in paise
  currency: string;
  plan: string;
  keyId?: string;
  razorpayKeyId?: string;
}

/** Request payload for POST /subscription/private/verify-payment */
export interface SubscriptionPaymentVerification {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  subscriptionPlanId: number;
}

/** Verification response returned by verify-payment & claimReferralPoint */
export interface PaymentVerificationResponse {
  verified: boolean;
  message: string;
  jwt?: string | null;
  role?: RoleType | null;
  subscriptionEndDate?: string | null;
}

/** Admin create/update payload for subscription plans */
export interface SubscriptionPlanAdminRequest {
  planName: string;
  durationInMonths: number; // max 6 per OpenAPI spec
  planPrice: number;        // min 100 per OpenAPI spec
  referralPointsRequired: number; // min 50
}

/** Admin plan item returned by /admin/allSubscriptionPlans & mutations */
export interface SubscriptionPlanAdminResponse {
  subscriptionPlanId: number;
  planName: string;
  durationInMonths: number;
  planPrice: number;
  referralPointsRequired: number;
  orderCount?: number;
  createdAt?: string;
  updatedAt?: string;
  updatedByAdmin?: string;
  createdByAdmin?: string;
}
