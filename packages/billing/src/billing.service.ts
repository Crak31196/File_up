export class BillingService {
  async createCheckoutSession(planCode: string, billingCycle: 'monthly' | 'yearly') {
    return {
      checkoutUrl: `https://billing.example/checkout?plan=${planCode}&cycle=${billingCycle}`
    };
  }
}
