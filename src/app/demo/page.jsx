'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';
import { removeItem, setQty } from '@/lib/slices';
import { money } from '@/lib/fmt';

/* ---------- small helpers ---------- */
const fmtDate = (d) =>
  `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;

const deliveryRange = () => {
  const a = new Date();
  const b = new Date();
  a.setDate(a.getDate() + 2);
  b.setDate(b.getDate() + 4);
  return `${fmtDate(a)} - ${fmtDate(b)}`;
};

const TrashIcon = () => (
  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-white" aria-hidden="true">
    <path d="M9 3h6l1 2h4v2H4V5h4l1-2zm-3 6h12l-1 12H7L6 9z" />
  </svg>
);
const HeartIcon = () => (
  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-white" aria-hidden="true">
    <path d="M12 21s-8-5.4-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.6-8 11-8 11z" />
  </svg>
);

const Card = ({ children, className = '' }) => (
  <section className={`rounded-md bg-white shadow-[0_2px_8px_rgba(0,0,0,0.15)] ${className}`}>{children}</section>
);

/* ---------- page ---------- */
export default function Cart() {
  const items = useSelector((s) => s.cart.items);
  const d = useDispatch();
  const [wish, setWish] = useState({}); 

  const count = items.reduce((n, i) => n + i.qty, 0);
  const subtotal = items.reduce((n, i) => n + i.price * i.qty, 0);

  const changeQty = (i, qty) => {
    const q = Math.max(1, Math.min(99, Number.isFinite(qty) ? qty : 1));
    d(setQty({ key: i.key, qty: q }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-[#6a11cb] to-[#2575fc] px-4 py-8 font-[Roboto,system-ui,sans-serif] text-[#4f4f4f]">
      <div className="mx-auto grid max-w-[1200px] gap-6 lg:grid-cols-[1fr_285px]">
        {/*----------------- LEFT COLUMN------------------------- */}
        <div className="space-y-6">
          <Card>
            <h1 className="border-b border-[#e5e5e5] px-6 py-5 text-[18px] font-normal">
              Cart - {count} {count === 1 ? 'item' : 'items'}
            </h1>

            {!items.length ? (
              <p className="px-6 py-10 text-sm">
                Your cart is empty.{' '}
                <Link href="/shop" className="font-medium text-[#1266f1] underline">
                  Browse the collection
                </Link>
              </p>
            ) : (
              <ul className="px-6">
                {items.map((i) => (
                  <li key={i.key} className="flex flex-wrap gap-5 border-b border-[#e5e5e5] py-6 last:border-b-0 sm:flex-nowrap">
                    {/*------------ image ----------------*/}
                    <Link
                      href={`/product/${i.slug}`}
                      className="block h-[138px] w-[118px] shrink-0 overflow-hidden rounded bg-[#e6e6e6]"
                    >
                      {i.image && <img src={i.image} alt={i.title} className="h-full w-full object-contain" />}
                    </Link>

                    {/*------------------ details------------------ */}
                    <div className="min-w-[140px] flex-1 text-[15px]">
                      <p className="font-bold text-[#3b3b3b]">{i.title}</p>
                      {i.color && <p className="mt-4">Color: {i.color}</p>}
                      {i.size && <p className="mt-4">Size: {i.size}</p>}

                      <div className="mt-4 flex gap-2">
                        <button
                          aria-label="Remove item"
                          onClick={() => d(removeItem(i.key))}
                          className="flex h-[29px] w-[42px] items-center justify-center rounded bg-[#1266f1] shadow-md transition hover:bg-[#0b5ae0]"
                        >
                          <TrashIcon />
                        </button>
                        <button
                          aria-label="Move to wish list"
                          aria-pressed={!!wish[i.key]}
                          onClick={() => setWish((w) => ({ ...w, [i.key]: !w[i.key] }))}
                          className={`flex h-[29px] w-[42px] items-center justify-center rounded shadow-md transition ${
                            wish[i.key] ? 'bg-[#c8143f]' : 'bg-[#f93154] hover:bg-[#e02448]'
                          }`}
                        >
                          <HeartIcon />
                        </button>
                      </div>
                    </div>

                    {/* quantity + price */}
                    <div className="flex w-full flex-col items-center sm:w-auto">
                      <div className="flex items-center gap-2">
                        <button
                          aria-label="Less"
                          onClick={() => changeQty(i, i.qty - 1)}
                          className="flex h-9 w-10 items-center justify-center rounded bg-[#1266f1] text-xl font-bold text-white shadow-md transition hover:bg-[#0b5ae0]"
                        >
                          −
                        </button>

                        <div className="relative">
                          <label className="absolute -top-2 left-2 bg-white px-1 text-[11px] leading-none text-[#8a8a8a]">
                            Quantity
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={99}
                            value={i.qty}
                            onChange={(e) => changeQty(i, parseInt(e.target.value, 10))}
                            className="h-9 w-[66px] rounded border border-[#c4c4c4] px-2 pt-1 text-[15px] text-[#3b3b3b] outline-none focus:border-[#1266f1]"
                          />
                        </div>

                        <button
                          aria-label="More"
                          onClick={() => changeQty(i, i.qty + 1)}
                          className="flex h-9 w-10 items-center justify-center rounded bg-[#1266f1] text-xl font-bold text-white shadow-md transition hover:bg-[#0b5ae0]"
                        >
                          +
                        </button>
                      </div>
                      <p className="mt-6 text-[15px] font-bold text-[#3b3b3b]">{money(i.price * i.qty)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="px-6 py-6">
            <h2 className="text-[15px] font-bold text-[#3b3b3b]">Expected shipping delivery</h2>
            <p className="mt-5 text-[15px]">{deliveryRange()}</p>
          </Card>

          <Card className="px-6 py-6">
            <h2 className="text-[15px] font-bold text-[#3b3b3b]">We accept</h2>
            <div className="mt-5 flex items-center gap-3">
              <span className="flex h-7 w-11 items-center justify-center rounded-sm bg-[#1a3a8f] text-[11px] font-black italic text-white">
                VISA
              </span>
              <span className="flex h-7 w-11 items-center justify-center rounded-sm bg-[#2a6fd6] text-[7px] font-bold leading-[8px] text-white">
                AMERICAN EXPRESS
              </span>
              <span className="flex h-7 w-11 items-center justify-center">
                <span className="-mr-2 h-5 w-5 rounded-full bg-[#eb001b]" />
                <span className="h-5 w-5 rounded-full bg-[#f79e1b] opacity-90" />
              </span>
              <span className="flex h-7 w-11 items-center justify-center rounded-sm border border-[#ddd] text-[10px] font-bold italic">
                <span className="text-[#253b80]">Pay</span>
                <span className="text-[#179bd7]">Pal</span>
              </span>
            </div>
          </Card>
        </div>

        {/*----------------- RIGHT COLUMN------------------------- */}
        <aside className="self-start">
          <Card>
            <h2 className="border-b border-[#e5e5e5] px-6 py-5 text-[18px] font-normal">Summary</h2>
            <div className="px-6 py-5 text-[15px]">
              <div className="flex justify-between py-1">
                <span>Products</span>
                <span>{money(subtotal)}</span>
              </div>
              <div className="flex justify-between border-b border-[#e5e5e5] pb-3 pt-1">
                <span>Shipping</span>
                <span>Gratis</span>
              </div>
              <div className="flex items-start justify-between pt-4 font-bold text-[#222]">
                <span className="leading-6">
                  Total amount
                  <br />
                  (including VAT)
                </span>
                <span className="pt-0.5">{money(subtotal)}</span>
              </div>

              <Link
                href="/checkout"
                aria-disabled={!items.length}
                tabIndex={items.length ? 0 : -1}
                className={`mt-6 flex h-[46px] items-center justify-center rounded bg-[#1266f1] text-[13px] font-medium uppercase tracking-wide text-white shadow-md transition hover:bg-[#0b5ae0] ${
                  items.length ? '' : 'pointer-events-none opacity-50'
                }`}
              >
                Go to checkout
              </Link>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}