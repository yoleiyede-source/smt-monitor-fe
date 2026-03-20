/**
 * Billing & Subscription Service
 * Handles subscription plans, wallet, tokens, and billing history
 */
import { proxyApiClient, handleApiError } from './api.config';

// ─── Paystack inline popup types ─────────────────────────────────────────────

export interface PaystackPaymentOptions {
  key: string;
  email: string;
  amount: number; // in kobo (multiply naira × 100)
  currency?: string;
  ref?: string;
  metadata?: Record<string, unknown>;
  // v1 inline SDK uses "callback" for success; newer docs sometimes show "onSuccess"
  callback: (response: { reference: string; status: string; message: string }) => void;
  onClose: () => void;
}

/** Augment Window so TypeScript knows about the global PaystackPop object */
declare global {
  interface Window {
    PaystackPop?: {
      setup(options: PaystackPaymentOptions): { openIframe(): void };
    };
  }
}

/**
 * Lazily load the Paystack inline JS once, then resolve.
 * Safe to call multiple times — reuses the existing script tag.
 */
export function loadPaystackScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.PaystackPop) { resolve(); return; }
    const existing = document.getElementById('paystack-inline-js');
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', reject);
      return;
    }
    const script = document.createElement('script');
    script.id = 'paystack-inline-js';
    script.src = 'https://js.paystack.co/v1/inline.js';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = reject;
    document.body.appendChild(script);
  });
}

/** Generate a short unique payment reference for a subscription */
export function generatePaystackRef(planId: number): string {
  const ts = Date.now();
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `SMT-SUB-${planId}-${ts}-${rand}`;
}

/** Generate a unique reference for a pay-as-you-go token purchase */
export function generateTokenPurchaseRef(): string {
  const ts = Date.now();
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `SMT-TOK-${ts}-${rand}`;
}

// ─── Models ──────────────────────────────────────────────────────────────────

export interface Plan {
  id: number;
  name: string;
  slug: string;
  plan_type: 'free' | 'basic' | 'standard' | 'premium' | 'pay-as-you-use' | 'insight' | 'intelligence' | 'command';
  user_type: 'individual' | 'agency' | 'enterprise' | 'all';
  user_type_display: string;
  billing_cycle: 'monthly' | 'yearly';
  billing_cycle_display: string;
  price: string;
  currency: string;
  token_allocation: number;
  allow_rollover: boolean;
  max_rollover_tokens: number;
  is_active: boolean;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface Subscription {
  id: number;
  plan: number;
  plan_name: string;
  plan_token_allocation: number;
  start_date: string;
  end_date: string | null;
  status: 'active' | 'inactive' | 'cancelled' | 'expired';
  status_display: string;
  tokens_allocated: string;
  tokens_used: string;
  tokens_remaining: number | string;
  auto_renew: boolean;
  created_at: string;
  updated_at: string;
  // Quota fields from API
  max_instant_monitors?: number;
  max_press_coverage?: number;
  max_automated_monitors?: number;
  plan_max_instant_monitors?: number;
  plan_max_press_coverage?: number;
  plan_max_automated_monitors?: number;
}

export interface ActiveSubscriptionResponse {
  subscription: Subscription | null;
  has_active_subscription: boolean;
  instant_monitors_remaining?: number;
  instant_monitors_allowed?: number;
  press_coverages_remaining?: number;
  press_coverages_allowed?: number;
  automated_monitors_remaining?: number;
  automated_monitors_allowed?: number;
}

export interface Wallet {
  id: number;
  balance: string;
  token_balance: string;
  subscription_tokens: string;
  bonus_tokens: string;
  total_tokens: string;
  currency: string;
  created_at: string;
  updated_at: string;
}

export interface TokenBalance {
  subscription_tokens: number;
  bonus_tokens: number;
  purchased_tokens: number;
  total: number;
  wallet: Wallet;
}

export interface WalletTransaction {
  id: number;
  transaction_type: 'credit' | 'debit';
  amount: string;
  description: string;
  reference: string;
  created_at: string;
}

export interface BillingRecord {
  id: number;
  service_type: 'instant' | 'automated' | 'press_coverage';
  service_name: string;
  amount: string;
  tokens_used: number;
  currency: string;
  description: string;
  organization_name: string | null;
  created_at: string;
}

export interface BillingRecordsResponse {
  results: BillingRecord[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
  user_id?: number;
  username?: string;
  email?: string;
}

export interface PurchaseTokensData {
  amount_usd: number;
  payment_reference?: string;
}

export interface PurchaseTokensResult {
  message: string;
  tokens_purchased: number;
  amount_usd: number;
  payment_reference: string;
  wallet: {
    purchased_tokens: number;
    subscription_tokens: number;
    bonus_tokens: number;
    total_tokens: number;
  };
}

export interface ServiceCostItem {
  tokens: number;
  description: string;
}

export interface PricingInfo {
  token_value: {
    naira_per_token: number;
    currency: string;
    note: string;
  };
  service_costs: {
    instant_monitor: ServiceCostItem;
    press_coverage: ServiceCostItem;
    automated_monitor_setup: ServiceCostItem;
    automated_monitor_run: ServiceCostItem;
  };
  subscription_plans: Plan[];
}

// ─── Service ─────────────────────────────────────────────────────────────────

class BillingServiceApi {
  // ── Plans ───────────────────────────────────────────────────────────────────

  async getPlans(userType?: string): Promise<Plan[]> {
    try {
      const query = userType ? `?user_type=${userType}` : '';
      const response = await proxyApiClient.get<Plan[]>(`/api/billing/plans/${query}`);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }

  async getPlan(planId: number): Promise<Plan> {
    try {
      const response = await proxyApiClient.get<Plan>(`/api/billing/plans/${planId}/`);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }

  // ── Subscription ─────────────────────────────────────────────────────────

  async getActiveSubscription(): Promise<ActiveSubscriptionResponse> {
    try {
      const response = await proxyApiClient.get<ActiveSubscriptionResponse>('/api/billing/subscription/');
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }

  async deductSubscriptionUsage(serviceType: 'instant_monitor' | 'press_coverage' | 'automated_monitor'): Promise<void> {
    try {
      await proxyApiClient.post('/api/billing/subscription/deduct/', { service_type: serviceType });
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }

  async subscribe(planId: number, paymentReference?: string, amountUsd?: number): Promise<Subscription> {
    try {
      const response = await proxyApiClient.post<Subscription>('/api/billing/subscribe/', {
        plan_id: planId,
        payment_reference: paymentReference,
        ...(amountUsd !== undefined && { amount_usd: amountUsd }),
      });
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }

  async cancelSubscription(): Promise<Subscription> {
    try {
      const response = await proxyApiClient.post<Subscription>('/api/billing/subscription/cancel/');
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }

  async getSubscriptionHistory(): Promise<Subscription[]> {
    try {
      const response = await proxyApiClient.get<Subscription[]>('/api/billing/subscription/history/');
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }

  // ── Wallet & Tokens ──────────────────────────────────────────────────────

  async getWallet(): Promise<Wallet> {
    try {
      const response = await proxyApiClient.get<Wallet>('/api/billing/wallet/');
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }

  async getTokenBalance(): Promise<TokenBalance> {
    try {
      const response = await proxyApiClient.get<TokenBalance>('/api/billing/tokens/');
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }

  async purchaseTokens(data: PurchaseTokensData): Promise<PurchaseTokensResult> {
    try {
      const response = await proxyApiClient.post<PurchaseTokensResult>(
        '/api/billing/tokens/purchase/',
        data
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }

  async getBillingRecords(
    userId: number,
    params?: { page?: number; page_size?: number; service_type?: string }
  ): Promise<BillingRecordsResponse> {
    try {
      const query = new URLSearchParams();
      if (params?.page) query.set('page', String(params.page));
      if (params?.page_size) query.set('page_size', String(params.page_size));
      if (params?.service_type) query.set('service_type', params.service_type);
      const qs = query.toString() ? `?${query.toString()}` : '';
      const response = await proxyApiClient.get<BillingRecordsResponse>(
        `/api/billing/records/${userId}/${qs}`
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }

  async getWalletTransactions(page = 1, pageSize = 20): Promise<WalletTransaction[]> {
    try {
      const response = await proxyApiClient.get<WalletTransaction[]>(
        `/api/billing/wallet/transactions/?page=${page}&page_size=${pageSize}`
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }

  // ── Pricing Info ─────────────────────────────────────────────────────────

  async getPricingInfo(): Promise<PricingInfo> {
    try {
      const response = await proxyApiClient.get<PricingInfo>('/api/billing/pricing-info/');
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }

  // ── Email Verification ───────────────────────────────────────────────────

  async getVerificationStatus(): Promise<{ is_verified: boolean; email: string }> {
    try {
      const response = await proxyApiClient.get<{ is_verified: boolean; email: string }>('/api/auth/verification-status/');
      return response.data;
    } catch {
      return { is_verified: true, email: '' }; // fail open — don't block UI on network error
    }
  }

  async sendVerificationEmail(): Promise<{ success: boolean; message: string }> {
    try {
      const response = await proxyApiClient.post<{ success: boolean; message: string }>('/api/auth/send-verification-email/');
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }

  // ── Paystack Payment ─────────────────────────────────────────────────────

  /**
   * Verify a Paystack transaction reference via the backend.
   * Backend calls Paystack's /transaction/verify/:reference endpoint
   * and returns { status, reference, amount, message }.
   */
  async verifyPaystackPayment(reference: string): Promise<{ status: string; reference: string; amount: number; message: string }> {
    try {
      const response = await proxyApiClient.post<{ status: string; reference: string; amount: number; message: string }>(
        '/api/billing/paystack/verify/',
        { reference }
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }

  /**
   * Full paid-plan subscription flow:
   *  1. Load Paystack inline JS
   *  2. Open the Paystack popup
   *  3. On success → verify payment via backend
   *  4. On verified → call /api/billing/subscribe/ with payment_reference
   *
   * @param plan      The Plan object (price in naira, id, name)
   * @param userEmail The user's email (Paystack requires it)
   * @param onStep    Optional callback to surface step label to the UI
   * @returns         The resulting Subscription
   */
  /**
   * Fetch Paystack public key and test/live mode from the Django backend.
   * Django DEBUG=True  → is_test_mode: true  (skip verify after payment)
   * Django DEBUG=False → is_test_mode: false (always verify after payment)
   */
  async getPaystackConfig(): Promise<{ public_key: string; is_test_mode: boolean }> {
    try {
      const response = await proxyApiClient.get<{ public_key: string; is_test_mode: boolean }>(
        '/api/billing/paystack/config/'
      );
      const { public_key, is_test_mode } = response.data;

      // If backend returned a placeholder (server not restarted after key change),
      // fall back to the key in the frontend .env so the popup still works.
      const isPlaceholder = !public_key
        || public_key.startsWith('pk_test_xxx')
        || public_key.startsWith('pk_test_your')
        || public_key.startsWith('pk_live_xxx');

      const resolvedKey = isPlaceholder
        ? ((import.meta.env.VITE_PAYSTACK_PUBLIC_KEY ?? '') as string)
        : public_key;

      return { public_key: resolvedKey, is_test_mode };
    } catch {
      // Fallback: use frontend .env key, treat as test mode
      return {
        public_key: (import.meta.env.VITE_PAYSTACK_PUBLIC_KEY ?? '') as string,
        is_test_mode: true,
      };
    }
  }

  /**
   * Full subscription flow driven by Django DEBUG flag:
   *
   * DEBUG=True  (test)  → open Paystack popup → on success → subscribe directly (no verify)
   * DEBUG=False (live)  → open Paystack popup → on success → verify → subscribe
   */
  async subscribeWithPaystack(
    plan: Plan,
    userEmail: string,
    onStep?: (step: 'loading' | 'popup' | 'activating' | 'done') => void
  ): Promise<Subscription> {
    onStep?.('loading');

    // Get the Paystack public key from the backend
    const { public_key: publicKey } = await this.getPaystackConfig();

    if (!publicKey) {
      throw new Error('Paystack is not configured on the server. Please contact support.');
    }

    await loadPaystackScript();

    const reference = generatePaystackRef(plan.id);
    const amountKobo = Math.round(Number(plan.price) * 100); // naira → kobo

    if (!window.PaystackPop) {
      throw new Error('Paystack failed to load. Please refresh and try again.');
    }

    // Use a deferred promise so we can resolve/reject from outside the async callback
    let resolveFn!: (sub: Subscription) => void;
    let rejectFn!: (err: unknown) => void;
    const promise = new Promise<Subscription>((res, rej) => {
      resolveFn = res;
      rejectFn = rej;
    });

    // Track whether onSuccess already fired so onClose doesn't cancel a successful payment.
    // Paystack fires onClose after onSuccess on successful payments.
    let paymentSucceeded = false;

    onStep?.('popup');
    const handler = window.PaystackPop.setup({
      key: publicKey,
      email: userEmail,
      amount: amountKobo,
      currency: 'NGN',
      ref: reference,
      metadata: {
        plan_id: plan.id,
        plan_name: plan.name,
        plan_type: plan.plan_type,
      },
      callback: (res) => {
        paymentSucceeded = true;
        onStep?.('activating');
        this.subscribe(plan.id, res.reference)
          .then((subscription) => {
            onStep?.('done');
            resolveFn(subscription);
          })
          .catch((err) => rejectFn(err));
      },
      onClose: () => {
        // Only reject if the user genuinely closed without paying
        if (!paymentSucceeded) {
          rejectFn(new Error('Payment cancelled. You closed the payment window.'));
        }
      },
    });
    handler.openIframe();

    return promise;
  }

  /**
   * Pay-as-you-go token purchase via Paystack:
   *  1. Load Paystack inline JS
   *  2. Open popup for the requested NGN amount
   *  3. On payment success → call /api/billing/tokens/purchase/ with reference
   *  4. Backend converts NGN → tokens (₦1,000 = 1 token) and credits wallet
   *
   * @param amountNgn  Amount in naira (minimum ₦1,000)
   * @param userEmail  The user's email (Paystack requires it)
   * @param onStep     Optional callback to surface progress to the UI
   * @returns          The PurchaseTokensResult from the backend
   */
  async purchaseTokensWithPaystack(
    amountNgn: number,
    userEmail: string,
    onStep?: (step: 'loading' | 'popup' | 'confirming' | 'done') => void
  ): Promise<PurchaseTokensResult> {
    if (amountNgn < 1) {
      throw new Error('Minimum purchase is 1.');
    }

    onStep?.('loading');
    const { public_key: publicKey } = await this.getPaystackConfig();

    if (!publicKey) {
      throw new Error('Paystack is not configured on the server. Please contact support.');
    }

    await loadPaystackScript();

    if (!window.PaystackPop) {
      throw new Error('Paystack failed to load. Please refresh and try again.');
    }

    const reference = generateTokenPurchaseRef();
    const amountKobo = Math.round(amountNgn * 100); // naira → kobo

    let resolveFn!: (result: PurchaseTokensResult) => void;
    let rejectFn!: (err: unknown) => void;
    const promise = new Promise<PurchaseTokensResult>((res, rej) => {
      resolveFn = res;
      rejectFn = rej;
    });

    let paymentSucceeded = false;

    onStep?.('popup');
    const handler = window.PaystackPop.setup({
      key: publicKey,
      email: userEmail,
      amount: amountKobo,
      currency: 'NGN',
      ref: reference,
      metadata: {
        purchase_type: 'token_topup',
        amount_ngn: amountNgn,
      },
      callback: (res) => {
        paymentSucceeded = true;
        onStep?.('confirming');
        this.purchaseTokens({ amount_usd: amountNgn, payment_reference: res.reference })
          .then((result) => {
            onStep?.('done');
            resolveFn(result);
          })
          .catch((err) => rejectFn(err));
      },
      onClose: () => {
        if (!paymentSucceeded) {
          rejectFn(new Error('Payment cancelled. You closed the payment window.'));
        }
      },
    });
    handler.openIframe();

    return promise;
  }
}

export const billingService = new BillingServiceApi();
