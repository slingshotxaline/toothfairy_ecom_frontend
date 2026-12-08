'use client';
import { Suspense, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { clearCart } from '@/lib/slices';

function Inner() {
  const sp = useSearchParams();
  const d = useDispatch();
  const failed = sp.get('failed'), n = sp.get('n');

  useEffect(() => { if (!failed) d(clearCart()); }, [failed, d]);

  return (
    <div className="mx-auto max-w-lg px-5 py-28 text-center">
      <h1 className="h-display text-5xl text-accent">{failed ? 'Payment not completed' : 'Thank you'}</h1>
      <p className="mt-4 text-muted">{failed ? 'Your online payment did not go through, so the order was cancelled. Your bag is still saved, so you can try again or choose cash on delivery.' : `Your order ${n} has been placed. We’ll confirm it by phone shortly.`}</p>
      {failed
        ? <Link href="/cart" className="btn mt-8">Back to my bag</Link>
        : <Link href="/shop" className="btn mt-8">Continue shopping</Link>}
    </div>
  );
}
export default function Success() { return <Suspense><Inner /></Suspense>; }