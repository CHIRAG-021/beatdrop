import { stripe } from '@/libs/stripe';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from "next/headers";
import { NextResponse } from 'next/server';
import { getURL } from '@/libs/helpers';
import { createOrRetrieveCustomer } from '@/libs/supabaseAdmin';

// Define a type for the request body
interface CheckoutRequestBody {
  price: {
    id: string;
  };
  quantity?: number;
  metadata?: Record<string, string>;
}

export async function POST(request: Request) {
  try {
    // Type the request body
    const { 
      price, 
      quantity = 1, 
      metadata = {} 
    }: CheckoutRequestBody = await request.json();

    const supabase = createRouteHandlerClient({ cookies });
    const {
      data: { user }
    } = await supabase.auth.getUser();

    const customer = await createOrRetrieveCustomer({
      uuid: user?.id || '',
      email: user?.email || ''
    });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      billing_address_collection: 'required',
      customer,
      line_items: [
        {
          price: price.id,
          quantity
        }
      ],
      mode: 'subscription',
      allow_promotion_codes: true,
      subscription_data: {
        metadata,
        trial_period_days: 14
      },
      success_url: `${getURL()}/account`,
      cancel_url: `${getURL()}/`
    });

    return NextResponse.json({ sessionId: session.id });
  } catch (err: unknown) {
    console.error(err);
    return new NextResponse('Internal Error', { status: 500 });
  }
}