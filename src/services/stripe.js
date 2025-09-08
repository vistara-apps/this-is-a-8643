import { loadStripe } from '@stripe/stripe-js';

const stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;

if (!stripePublishableKey) {
  console.warn('Stripe publishable key not found. Fiat payment features will use mock data.');
}

// Initialize Stripe
let stripePromise = null;
if (stripePublishableKey) {
  stripePromise = loadStripe(stripePublishableKey);
}

// Stripe service for fiat payments
export const stripeService = {
  /**
   * Get Stripe instance
   */
  async getStripe() {
    if (!stripePromise) {
      throw new Error('Stripe not initialized. Please check your publishable key.');
    }
    return await stripePromise;
  },

  /**
   * Create payment intent for one-time payments
   */
  async createPaymentIntent(amount, currency = 'usd', metadata = {}) {
    if (!stripePublishableKey) {
      // Mock payment intent
      return {
        client_secret: `pi_mock_${Math.random().toString(36).substr(2, 24)}_secret_mock`,
        id: `pi_mock_${Math.random().toString(36).substr(2, 24)}`,
        amount: amount * 100, // Stripe uses cents
        currency,
        status: 'requires_payment_method',
        metadata,
      };
    }

    try {
      // In a real implementation, this would call your backend API
      // which would create the payment intent using Stripe's server-side SDK
      const response = await fetch('/api/create-payment-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amount * 100, // Convert to cents
          currency,
          metadata: {
            ...metadata,
            app: 'ConnectNow',
          },
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create payment intent');
      }

      return await response.json();
    } catch (error) {
      console.error('Error creating payment intent:', error);
      throw error;
    }
  },

  /**
   * Confirm payment with payment method
   */
  async confirmPayment(clientSecret, paymentMethod, returnUrl) {
    if (!stripePublishableKey) {
      // Mock payment confirmation
      return {
        paymentIntent: {
          id: `pi_mock_${Math.random().toString(36).substr(2, 24)}`,
          status: 'succeeded',
          amount: 1000,
          currency: 'usd',
        },
        error: null,
      };
    }

    try {
      const stripe = await this.getStripe();
      
      const result = await stripe.confirmCardPayment(clientSecret, {
        payment_method: paymentMethod,
        return_url: returnUrl,
      });

      return result;
    } catch (error) {
      console.error('Error confirming payment:', error);
      throw error;
    }
  },

  /**
   * Create setup intent for saving payment methods
   */
  async createSetupIntent(customerId, metadata = {}) {
    if (!stripePublishableKey) {
      // Mock setup intent
      return {
        client_secret: `seti_mock_${Math.random().toString(36).substr(2, 24)}_secret_mock`,
        id: `seti_mock_${Math.random().toString(36).substr(2, 24)}`,
        status: 'requires_payment_method',
        customer: customerId,
        metadata,
      };
    }

    try {
      const response = await fetch('/api/create-setup-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customer_id: customerId,
          metadata: {
            ...metadata,
            app: 'ConnectNow',
          },
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create setup intent');
      }

      return await response.json();
    } catch (error) {
      console.error('Error creating setup intent:', error);
      throw error;
    }
  },

  /**
   * Create customer for recurring payments
   */
  async createCustomer(email, name, metadata = {}) {
    if (!stripePublishableKey) {
      // Mock customer creation
      return {
        id: `cus_mock_${Math.random().toString(36).substr(2, 24)}`,
        email,
        name,
        created: Math.floor(Date.now() / 1000),
        metadata,
      };
    }

    try {
      const response = await fetch('/api/create-customer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          name,
          metadata: {
            ...metadata,
            app: 'ConnectNow',
          },
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create customer');
      }

      return await response.json();
    } catch (error) {
      console.error('Error creating customer:', error);
      throw error;
    }
  },

  /**
   * Create subscription for premium features
   */
  async createSubscription(customerId, priceId, metadata = {}) {
    if (!stripePublishableKey) {
      // Mock subscription creation
      return {
        id: `sub_mock_${Math.random().toString(36).substr(2, 24)}`,
        customer: customerId,
        status: 'active',
        current_period_start: Math.floor(Date.now() / 1000),
        current_period_end: Math.floor((Date.now() + 30 * 24 * 60 * 60 * 1000) / 1000),
        items: {
          data: [
            {
              price: {
                id: priceId,
                unit_amount: 999, // $9.99
                currency: 'usd',
                recurring: { interval: 'month' },
              },
            },
          ],
        },
        metadata,
      };
    }

    try {
      const response = await fetch('/api/create-subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customer_id: customerId,
          price_id: priceId,
          metadata: {
            ...metadata,
            app: 'ConnectNow',
          },
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create subscription');
      }

      return await response.json();
    } catch (error) {
      console.error('Error creating subscription:', error);
      throw error;
    }
  },

  /**
   * Cancel subscription
   */
  async cancelSubscription(subscriptionId) {
    if (!stripePublishableKey) {
      // Mock subscription cancellation
      return {
        id: subscriptionId,
        status: 'canceled',
        canceled_at: Math.floor(Date.now() / 1000),
      };
    }

    try {
      const response = await fetch(`/api/cancel-subscription/${subscriptionId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to cancel subscription');
      }

      return await response.json();
    } catch (error) {
      console.error('Error canceling subscription:', error);
      throw error;
    }
  },

  /**
   * Get customer's payment methods
   */
  async getPaymentMethods(customerId) {
    if (!stripePublishableKey) {
      // Mock payment methods
      return [
        {
          id: `pm_mock_${Math.random().toString(36).substr(2, 24)}`,
          type: 'card',
          card: {
            brand: 'visa',
            last4: '4242',
            exp_month: 12,
            exp_year: 2025,
          },
          created: Math.floor(Date.now() / 1000),
        },
      ];
    }

    try {
      const response = await fetch(`/api/payment-methods/${customerId}`);

      if (!response.ok) {
        throw new Error('Failed to fetch payment methods');
      }

      const data = await response.json();
      return data.payment_methods || [];
    } catch (error) {
      console.error('Error fetching payment methods:', error);
      return [];
    }
  },

  /**
   * Process tip payment
   */
  async processTip(fromCustomerId, toUserId, amount, currency = 'usd', message = '') {
    try {
      // Create payment intent for the tip
      const paymentIntent = await this.createPaymentIntent(amount, currency, {
        type: 'tip',
        from_customer: fromCustomerId,
        to_user: toUserId,
        message,
      });

      return {
        paymentIntent,
        type: 'tip',
        amount,
        currency,
        recipient: toUserId,
        message,
      };
    } catch (error) {
      console.error('Error processing tip:', error);
      throw error;
    }
  },

  /**
   * Create payout for creators
   */
  async createPayout(recipientId, amount, currency = 'usd', metadata = {}) {
    if (!stripePublishableKey) {
      // Mock payout creation
      return {
        id: `po_mock_${Math.random().toString(36).substr(2, 24)}`,
        amount: amount * 100,
        currency,
        status: 'pending',
        recipient: recipientId,
        arrival_date: Math.floor((Date.now() + 2 * 24 * 60 * 60 * 1000) / 1000),
        metadata,
      };
    }

    try {
      const response = await fetch('/api/create-payout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          recipient_id: recipientId,
          amount: amount * 100, // Convert to cents
          currency,
          metadata: {
            ...metadata,
            app: 'ConnectNow',
          },
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create payout');
      }

      return await response.json();
    } catch (error) {
      console.error('Error creating payout:', error);
      throw error;
    }
  },
};

// Payment utilities
export const paymentUtils = {
  /**
   * Format currency amount for display
   */
  formatCurrency(amount, currency = 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount);
  },

  /**
   * Validate payment amount
   */
  validateAmount(amount, currency = 'usd') {
    const minAmounts = {
      usd: 0.50,
      eur: 0.50,
      gbp: 0.30,
    };

    const maxAmounts = {
      usd: 999999.99,
      eur: 999999.99,
      gbp: 999999.99,
    };

    const min = minAmounts[currency.toLowerCase()] || 0.50;
    const max = maxAmounts[currency.toLowerCase()] || 999999.99;

    if (amount < min) {
      return {
        isValid: false,
        error: `Minimum amount is ${this.formatCurrency(min, currency)}`,
      };
    }

    if (amount > max) {
      return {
        isValid: false,
        error: `Maximum amount is ${this.formatCurrency(max, currency)}`,
      };
    }

    return { isValid: true };
  },

  /**
   * Calculate platform fee
   */
  calculateFee(amount, feePercentage = 2.9, fixedFee = 0.30) {
    const percentageFee = amount * (feePercentage / 100);
    const totalFee = percentageFee + fixedFee;
    const netAmount = amount - totalFee;

    return {
      grossAmount: amount,
      platformFee: totalFee,
      netAmount: Math.max(0, netAmount),
      feeBreakdown: {
        percentage: percentageFee,
        fixed: fixedFee,
      },
    };
  },

  /**
   * Get supported currencies
   */
  getSupportedCurrencies() {
    return [
      { code: 'USD', name: 'US Dollar', symbol: '$' },
      { code: 'EUR', name: 'Euro', symbol: '€' },
      { code: 'GBP', name: 'British Pound', symbol: '£' },
      { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
      { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
      { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
    ];
  },

  /**
   * Get subscription plans
   */
  getSubscriptionPlans() {
    return [
      {
        id: 'creator_basic',
        name: 'Creator Basic',
        description: 'Enhanced analytics and creator tools',
        price: 9.99,
        currency: 'USD',
        interval: 'month',
        features: [
          'Advanced analytics',
          'Custom profile themes',
          'Priority support',
          'Enhanced discovery',
        ],
        stripePriceId: 'price_creator_basic_monthly',
      },
      {
        id: 'creator_pro',
        name: 'Creator Pro',
        description: 'Full creator monetization suite',
        price: 29.99,
        currency: 'USD',
        interval: 'month',
        features: [
          'All Creator Basic features',
          'Advanced monetization tools',
          'Custom branding',
          'API access',
          'White-label options',
        ],
        stripePriceId: 'price_creator_pro_monthly',
      },
      {
        id: 'power_user',
        name: 'Power User',
        description: 'Advanced features for heavy users',
        price: 4.99,
        currency: 'USD',
        interval: 'month',
        features: [
          'AI summarization',
          'Advanced discovery filters',
          'Unlimited groups',
          'Priority messaging',
        ],
        stripePriceId: 'price_power_user_monthly',
      },
    ];
  },

  /**
   * Check if user has active subscription
   */
  hasActiveSubscription(subscriptions, planId) {
    return subscriptions.some(sub => 
      sub.status === 'active' && 
      sub.items.data.some(item => item.price.id === planId)
    );
  },

  /**
   * Get next billing date
   */
  getNextBillingDate(subscription) {
    if (!subscription || subscription.status !== 'active') {
      return null;
    }

    return new Date(subscription.current_period_end * 1000);
  },
};

export default {
  stripeService,
  paymentUtils,
};
