"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { useProductQuery, useProductsQuery } from "@/lib/api";
import { addItem, toast } from "@/lib/slices";
import { money } from "@/lib/fmt";
import { CHARTS } from "@/lib/sizeCharts";
import Garment from "@/components/Garment";
import ProductCard from "@/components/ProductCard";
import { SizeChartModal } from "@/components/SizeChart";

/* ---------- description parsing ---------- */
const SPEC_KEYS =
  "Occasion|Fabric|Material|Colou?r|Type|Work|Pattern|Fit|Neck|Sleeves?|Length|Care|Country of Origin|Style|Lining|Closure";
const SPEC_RE = new RegExp(`^(${SPEC_KEYS})\\s*[:\\-–]?\\s+(.+)$`, "i");
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

// Rich HTML (from the admin editor) is shown as-is. Plain pasted text is split into
// highlights, paragraphs, a note and key/value specs.
function parseDescription(text = "") {
  if (/<[a-z][\s\S]*>/i.test(text)) return { html: text, specs: [] };
  const specs = [],
    highlights = [],
    paras = [];
  let note = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || /^product highlights?$/i.test(line)) continue;
    const mf = line.match(/^Manufactured.*?\bby\s+(.+)$/i);
    if (mf) {
      specs.push(["Manufacturer", mf[1]]);
      continue;
    }
    const nt = line.match(/^(?:do\s+)?note\s*[:\-]?\s*(.+)$/i);
    if (nt) {
      note = nt[1]
        .split(/\s*\d+\.\)\s*/)
        .map((s) => s.trim())
        .filter(Boolean);
      continue;
    }
    const sp = line.match(SPEC_RE);
    if (sp && sp[2].length <= 80) {
      specs.push([cap(sp[1]), sp[2]]);
      continue;
    }
    (line.length <= 70 ? highlights : paras).push(line);
  }
  return { specs, highlights, paras, note };
}

/* ---------- small pieces ---------- */
const ICONS = {
  sparkle: "M10 2l1.8 5.2L17 9l-5.2 1.8L10 16l-1.8-5.2L3 9l5.2-1.8z",
  wave: "M2 7c2-3 4-3 6 0s4 3 6 0 3-2 4-1M2 13c2-3 4-3 6 0s4 3 6 0 3-2 4-1",
  drop: "M10 2.5S4.5 8.5 4.5 12a5.5 5.5 0 0011 0C15.5 8.5 10 2.5 10 2.5z",
  star: "M10 2.5l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L2.8 7.8l5-.7z",
  pin: "M10 18s6-5.2 6-10a6 6 0 10-12 0c0 4.8 6 10 6 10zM10 10.2a2.2 2.2 0 100-4.4 2.2 2.2 0 000 4.4z",
  tag: "M3 3h6.5l7.5 7.5-6.5 6.5L3 9.5zM6.5 6.5h.01",
  dot: "M10 6a4 4 0 100 8 4 4 0 000-8z",
};
const iconFor = (k) => {
  k = k.toLowerCase();
  if (k.includes("occasion")) return "sparkle";
  if (/fabric|material|lining/.test(k)) return "wave";
  if (k.includes("colo")) return "drop";
  if (/work|pattern|style/.test(k)) return "star";
  if (/country|origin/.test(k)) return "pin";
  if (/type|category|set/.test(k)) return "tag";
  return "dot";
};
const Icon = ({ k, size = 18 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={ICONS[iconFor(k)]} />
  </svg>
);
const Check = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    aria-hidden="true"
    className="mt-0.5 shrink-0 text-accent"
  >
    <circle cx="8" cy="8" r="6.5" />
    <path d="M5 8.2l2 2 4-4.4" />
  </svg>
);

const TABS = [
  ["story", "The story"],
  ["specs", "Specifications"],
  ["ship", "Delivery & payment"],
];
const GLANCE_ORDER = [
  "occasion",
  "fabric",
  "material",
  "colour",
  "color",
  "work",
  "type",
  "category",
  "set type",
];

export default function ProductPage() {
  const { slug } = useParams();
  const { data: p, isLoading, error } = useProductQuery(slug);
  const { data: rel } = useProductsQuery(
    { category: p?.category?.slug, limit: 5 },
    { skip: !p?.category?.slug },
  );
  const d = useDispatch();
  const router = useRouter();
  const [vid, setVid] = useState("");
  const [qty, setQty] = useState(1);
  const [img, setImg] = useState(0);
  const [chart, setChart] = useState(false);
  const [tab, setTab] = useState("story");

  if (isLoading)
    return (
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-10 md:grid-cols-2">
        <div className="aspect-[4/5] animate-pulse bg-surface" />
        <div className="h-96 animate-pulse bg-surface" />
      </div>
    );
  if (error || !p)
    return (
      <p className="py-32 text-center text-muted">
        We couldn’t find this piece.{" "}
        <Link href="/shop" className="text-fg underline">
          Back to shop
        </Link>
      </p>
    );

  const imgs = [p.baseImage, ...(p.images || [])].filter(Boolean);
  const chartKey = CHARTS[p.category?.slug] ? p.category.slug : null;
  const v = p.variants.find((x) => x.id === vid);
  const price = v?.price ?? p.price;
  const hasVariants = p.variants.length > 0;
  const stock = hasVariants ? v?.stock : p.trackStock ? p.stock : 99;
  const isMale = ["boys", "men"].includes(p.category?.slug);
  const off =
    p.onSale && !v?.price ? Math.round((1 - price / p.basePrice) * 100) : 0;
  const related = (rel?.items || []).filter((x) => x.id !== p.id).slice(0, 4);
  const go = (n) => setImg((img + n + imgs.length) % imgs.length);

  const add = (buyNow) => {
    if (hasVariants && !v) return d(toast("Please choose a size first."));
    d(
      addItem({
        productId: p.id,
        variantId: v?.id || null,
        slug: p.slug,
        title: p.title,
        image: p.baseImage,
        price,
        qty,
        size: v?.size,
        color: v?.color,
        max: Math.min(stock || 1, 20),
      }),
    );
    d(toast("Added to your bag."));
    if (buyNow) router.push("/cart");
  };

  /* description + specs */
  const desc = parseDescription(p.description || "");
  const base = [
    p.category && ["Category", p.category.name],
    p.brand && ["Brand", p.brand.name],
    p.style && [
      "Set type",
      p.style === "twinning" ? "Twinning set" : "Single piece",
    ],
    ...(p.customFields || []).map((f) => [f.key, f.value]),
  ].filter(Boolean);
  const seen = new Set();
  const specs = [...desc.specs, ...base].filter(([k]) =>
    seen.has(k.toLowerCase()) ? false : seen.add(k.toLowerCase()),
  );
  const rank = (k) => {
    const i = GLANCE_ORDER.indexOf(k.toLowerCase());
    return i === -1 ? 99 : i;
  };
  const glance = specs
    .filter(([k]) => k !== "Manufacturer" && k !== "Brand")
    .sort((a, b) => rank(a[0]) - rank(b[0]))
    .slice(0, 4);
  const hasStory = desc.html || desc.highlights?.length || desc.paras?.length;

  return (
    <div className="mx-auto max-w-[1200px] px-5 pb-28 pt-6 lg:pb-16">
      <nav aria-label="Breadcrumb" className="text-xs text-muted">
        <Link href="/" className="hover:text-fg">
          Home
        </Link>{" "}
        <span aria-hidden="true">/</span>{" "}
        <Link href="/shop" className="hover:text-fg">
          Shop
        </Link>
        {p.category && (
          <>
            {" "}
            <span aria-hidden="true">/</span>{" "}
            <Link
              href={`/shop?category=${p.category.slug}`}
              className="hover:text-fg"
            >
              {p.category.name}
            </Link>
          </>
        )}
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
        {/* Gallery */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="relative aspect-[4/5] overflow-hidden bg-card">
            {imgs.length ? (
              <img
                src={imgs[img]}
                alt={p.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="grid h-full place-items-center">
                <Garment
                  kind={isMale ? "kurta" : "dress"}
                  className="h-[85%]"
                  id="pp"
                />
              </div>
            )}
            {p.soldOut && (
              <span className="absolute left-3 top-3 bg-bg px-3 py-1.5 text-[10px] uppercase tracking-wider2">
                Sold out
              </span>
            )}
            {off > 0 && !p.soldOut && (
              <span className="absolute left-3 top-3 bg-accent px-3 py-1.5 text-[10px] uppercase tracking-wider2 text-bg">
                {off}% off
              </span>
            )}
            {imgs.length > 1 && (
              <>
                <button
                  aria-label="Previous image"
                  onClick={() => go(-1)}
                  className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-neutral-800 shadow hover:bg-white"
                >
                  ‹
                </button>
                <button
                  aria-label="Next image"
                  onClick={() => go(1)}
                  className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-neutral-800 shadow hover:bg-white"
                >
                  ›
                </button>
                <span className="absolute bottom-3 right-3 bg-white/90 px-2.5 py-1 text-xs text-neutral-700">
                  {img + 1} / {imgs.length}
                </span>
              </>
            )}
          </div>
          {imgs.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {imgs.map((u, i) => (
                <button
                  key={u}
                  onClick={() => setImg(i)}
                  aria-label={`Show image ${i + 1}`}
                  aria-current={i === img}
                  className={`h-20 w-16 shrink-0 overflow-hidden border-2 transition ${i === img ? "border-accent" : "border-transparent opacity-70 hover:opacity-100"}`}
                >
                  <img src={u} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Purchase panel */}
        <div>
          <p className="eyebrow">
            {[p.brand?.name, p.category?.name].filter(Boolean).join(" · ")}
          </p>
          <h1 className="h-display mt-3 text-2xl text-accent md:text-3xl">
            {p.title}
          </h1>

          <div className="mt-5 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl">{money(price)}</span>
            {p.onSale && !v?.price && (
              <s className="text-lg text-muted">{money(p.basePrice)}</s>
            )}
            {off > 0 && (
              <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs text-bg">
                Save {off}%
              </span>
            )}
          </div>
          <p className="mt-2 text-sm">
            {p.soldOut ? (
              <span className="text-red-400">Currently sold out</span>
            ) : stock != null && stock <= 5 && v ? (
              <span className="text-accent">
                Only {stock} left in this size
              </span>
            ) : (
              <span className="text-muted">In stock · ready to ship</span>
            )}
          </p>

          {hasVariants && (
            <fieldset className="mt-7">
              <legend className="flex w-full items-center justify-between">
                <span className="label !mb-0">
                  Size{" "}
                  {v && (
                    <span className="ml-1 normal-case tracking-normal text-fg">
                      · {v.size}
                    </span>
                  )}
                </span>
                {chartKey && (
                  <button
                    type="button"
                    onClick={() => setChart(true)}
                    className="text-xs text-accent underline underline-offset-2"
                  >
                    Size chart
                  </button>
                )}
              </legend>
              <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5">
                {p.variants.map((x) => (
                  <button
                    key={x.id}
                    disabled={x.stock < 1}
                    aria-pressed={vid === x.id}
                    onClick={() => {
                      setVid(x.id);
                      setQty(1);
                    }}
                    className={`border py-2.5 text-sm transition disabled:cursor-not-allowed disabled:line-through disabled:opacity-35 ${vid === x.id ? "border-fg bg-fg text-bg" : "border-line hover:border-accent"}`}
                  >
                    {[x.size, x.color].filter(Boolean).join(" / ") ||
                      "Standard"}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <div className="mt-7 flex items-stretch gap-3">
            <div
              className="flex items-center border border-line"
              role="group"
              aria-label="Quantity"
            >
              <button
                aria-label="Decrease quantity"
                className="px-4 text-lg"
                onClick={() => setQty(Math.max(1, qty - 1))}
              >
                −
              </button>
              <span className="w-8 text-center text-sm" aria-live="polite">
                {qty}
              </span>
              <button
                aria-label="Increase quantity"
                className="px-4 text-lg"
                onClick={() => setQty(Math.min(qty + 1, stock || 1))}
              >
                +
              </button>
            </div>
            {p.soldOut ? (
              <button className="btn flex-1" disabled>
                Sold out
              </button>
            ) : (
              <button className="btn flex-1 !py-4" onClick={() => add(false)}>
                Add to bag · {money(price * qty)}
              </button>
            )}
          </div>
          {!p.soldOut && (
            <button
              className="btn-ghost mt-3 w-full !py-3.5"
              onClick={() => add(true)}
            >
              Buy now
            </button>
          )}

          <ul className="mt-8 grid gap-3 border-t border-line pt-6 text-sm text-muted">
            <li className="flex gap-3">
              <Check />
              Cash on delivery or secure online payment (cards, bKash, Nagad)
            </li>
            <li className="flex gap-3">
              <Check />
              Fast delivery inside Dhaka, tracked nationwide
            </li>
            <li className="flex gap-3">
              <Check />
              Need a different size or design?{" "}
              <Link href="/#custom" className="ml-1 text-accent underline">
                Order a custom piece in 3 days
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* ---------- Product information (tabbed) ---------- */}
      <section
        className="mt-16 border-t border-line pt-12"
        aria-labelledby="about"
      >
        <p className="eyebrow">Know your piece</p>
        <h2
          id="about"
          className="h-display mt-2 text-3xl text-accent md:text-4xl"
        >
          About this piece
        </h2>

        {/* At a glance */}
        {glance.length > 0 && (
          <ul
            className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4"
            aria-label="At a glance"
          >
            {glance.map(([k, val]) => (
              <li
                key={k}
                className="relative overflow-hidden border border-line bg-surface p-4"
              >
                <span
                  className="absolute inset-x-0 top-0 h-[2px] bg-accent"
                  aria-hidden="true"
                />
                <span className="grid h-9 w-9 place-items-center rounded-full border border-line text-accent">
                  <Icon k={k} />
                </span>
                <p className="eyebrow mt-3">{k}</p>
                <p className="mt-1 text-[15px] leading-snug">{val}</p>
              </li>
            ))}
          </ul>
        )}

        {/* Tabs */}
        <div
          className="mt-10 flex gap-1 overflow-x-auto border-b border-line"
          role="tablist"
          aria-label="Product information"
        >
          {TABS.map(([id, label]) => (
            <button
              key={id}
              role="tab"
              id={`tab-${id}`}
              aria-selected={tab === id}
              aria-controls={`panel-${id}`}
              onClick={() => setTab(id)}
              className={`-mb-px whitespace-nowrap border-b-2 px-5 py-3 text-[11px] uppercase tracking-wider2 transition ${tab === id ? "border-accent text-fg" : "border-transparent text-muted hover:text-fg"}`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Story */}
        {tab === "story" && (
          <div
            role="tabpanel"
            id="panel-story"
            aria-labelledby="tab-story"
            className="grid gap-10 pt-8 lg:grid-cols-[1.5fr_1fr] lg:gap-14"
          >
            <div>
              {desc.html ? (
                <div
                  className="rich max-w-prose"
                  dangerouslySetInnerHTML={{ __html: desc.html }}
                />
              ) : hasStory ? (
                <div className="max-w-prose">
                  {desc.highlights.length > 0 && (
                    <ul className="grid gap-3">
                      {desc.highlights.map((h) => (
                        <li key={h} className="flex gap-3 text-[15px]">
                          <Check />
                          {h}
                        </li>
                      ))}
                    </ul>
                  )}
                  {desc.paras.map((t, i) => (
                    <p
                      key={i}
                      className={`mt-5 leading-relaxed text-muted ${i === 0 && !desc.highlights.length ? "border-l-2 border-accent pl-5 text-lg text-fg" : ""}`}
                    >
                      {t}
                    </p>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted">More details coming soon.</p>
              )}
            </div>

            <div className="grid h-fit gap-4">
              {desc.note?.length > 0 && (
                <aside className="bg-card p-6 text-bg" aria-labelledby="gk">
                  <h3 id="gk" className="font-display text-2xl">
                    Good to know
                  </h3>
                  <ol className="mt-3 grid gap-3 text-sm leading-relaxed">
                    {desc.note.map((n, i) => (
                      <li key={i} className="flex gap-3">
                        <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-bg text-[11px] text-fg">
                          {i + 1}
                        </span>
                        <span>{n}</span>
                      </li>
                    ))}
                  </ol>
                </aside>
              )}
              <aside className="border border-line bg-surface p-6">
                <h3 className="eyebrow">Not sure about the fit?</h3>
                <p className="mt-2 text-sm text-muted">
                  Compare measurements before you order, or have it stitched to
                  your child’s exact size.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {chartKey && (
                    <button
                      className="btn-ghost"
                      onClick={() => setChart(true)}
                    >
                      Size chart
                    </button>
                  )}
                  <Link href="/#custom" className="btn-ghost">
                    Custom order
                  </Link>
                </div>
              </aside>
            </div>
          </div>
        )}

        {/* Specifications */}
        {tab === "specs" && (
          <div
            role="tabpanel"
            id="panel-specs"
            aria-labelledby="tab-specs"
            className="pt-8"
          >
            {specs.length ? (
              <dl className="grid border-l border-t border-line md:grid-cols-2">
                {specs.map(([k, val]) => (
                  <div
                    key={k}
                    className="flex items-start gap-4 border-b border-r border-line p-5"
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-accent">
                      <Icon k={k} />
                    </span>
                    <div>
                      <dt className="eyebrow">{k}</dt>
                      <dd className="mt-1 text-[15px]">{val}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="text-sm text-muted">
                No specifications listed for this piece.
              </p>
            )}
          </div>
        )}

        {/* Delivery & payment */}
        {tab === "ship" && (
          <div
            role="tabpanel"
            id="panel-ship"
            aria-labelledby="tab-ship"
            className="grid gap-4 pt-8 md:grid-cols-3"
          >
            {[
              [
                "Delivery",
                "We deliver across Bangladesh. Inside Dhaka orders arrive fastest; the exact charge and delivery time for your area are shown at checkout.",
              ],
              [
                "Payment",
                "Pay with cash on delivery, or online with cards, bKash and Nagad through SSLCommerz. Online payments are verified securely.",
              ],
              [
                "Made for you",
                "Want a different size, colour or design? Place a custom order and we stitch it in 3 days.",
              ],
            ].map(([t, txt], i) => (
              <div key={t} className="border border-line bg-surface p-6">
                <span className="h-display text-3xl text-accent">0{i + 1}</span>
                <h3 className="mt-3 text-base font-medium">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{txt}</p>
                {t === "Made for you" && (
                  <Link
                    href="/#custom"
                    className="mt-4 inline-block text-sm text-accent underline"
                  >
                    Start a custom order
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {related.length > 0 && (
        <section
          className="mt-16 border-t border-line pt-12"
          aria-labelledby="more"
        >
          <h2 id="more" className="h-display text-3xl text-accent md:text-4xl">
            You may also like
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {related.map((x, i) => (
              <ProductCard key={x.id} p={x} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile sticky buy bar */}
      {!p.soldOut && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-line bg-bg px-5 py-3 lg:hidden">
          <div className="leading-tight">
            <p className="text-lg">{money(price)}</p>
            {hasVariants && !v && (
              <p className="text-[11px] text-muted">Choose a size</p>
            )}
          </div>
          <button className="btn flex-1" onClick={() => add(false)}>
            Add to bag
          </button>
        </div>
      )}

      {chart && (
        <SizeChartModal
          cat={chartKey}
          highlight={v?.size}
          onClose={() => setChart(false)}
        />
      )}
    </div>
  );
}
