import { NextRequest, NextResponse } from 'next/server';

export interface BillingInfo {
  plan: 'free' | 'pro' | 'enterprise';
  status: 'active' | 'cancelled' | 'past_due';
  currentPeriodEnd: string;
  amount: number;
  currency: string;
  paymentMethod?: {
    type: 'card' | 'paypal';
    last4?: string;
    brand?: string;
  };
}

const DEFAULT_BILLING: BillingInfo = {
  plan: 'pro',
  status: 'active',
  currentPeriodEnd: '2024-12-31T23:59:59Z',
  amount: 49.99,
  currency: 'CAD',
  paymentMethod: {
    type: 'card',
    last4: '4242',
    brand: 'visa',
  },
};

export async function GET(request: NextRequest) {
  try {
    // In a real app, this would fetch from database based on user ID
    // For now, return mock data
    return NextResponse.json(DEFAULT_BILLING);
  } catch (error) {
    console.error('Error fetching billing info:', error);
    return NextResponse.json(
      { error: 'Failed to fetch billing info' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const action = await request.json();
    
    if (action.type === 'create_portal_session') {
      // In a real app, this would create a Stripe billing portal session
      const portalUrl = 'https://billing.stripe.com/p/session/mock_portal_session';
      return NextResponse.json({ url: portalUrl });
    }
    
    return NextResponse.json(
      { error: 'Invalid action' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error processing billing action:', error);
    return NextResponse.json(
      { error: 'Failed to process billing action' },
      { status: 500 }
    );
  }
} 