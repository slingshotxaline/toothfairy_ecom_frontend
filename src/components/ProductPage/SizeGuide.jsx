"use client";
import { useEffect, useState } from "react";
import Image from "next/image";

const CHARTS = [
  { key: "boy", label: "Boys", note: "Age 0 – Teen", w: 1414, h: 1038 },
  { key: "girls", label: "Girls", note: "Age 0 – Teen", w: 1414, h: 1276 },
  { key: "men", label: "Men", note: "Size 40 – 50", w: 1414, h: 1095 },
  { key: "women", label: "Women", note: "Size 40 – 50", w: 1394, h: 1359 },
];

// map product.style values to a chart index
const STYLE_MAP = {
  boy: 0,
  boys: 0,
  girl: 1,
  girls: 1,
  men: 2,
  man: 2,
  women: 3,
  woman: 3,
};

export default function SizeGuide({ style }) {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false); // drives the enter animation
  const [idx, setIdx] = useState(STYLE_MAP[String(style).toLowerCase()] ?? 0);
  const [zoom, setZoom] = useState(false);

  const go = (i) => {
    setIdx((i + CHARTS.length) % CHARTS.length);
    setZoom(false);
  };

  useEffect(() => {
    if (!open) {
      setShown(false);
      return;
    }
    const raf = requestAnimationFrame(() => setShown(true));
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowRight") go(idx + 1);
      if (e.key === "ArrowLeft") go(idx - 1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, idx]);

  const c = CHARTS[idx];

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="btn-ghost mt-4 flex w-full items-center justify-center gap-2"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 17 17 3l4 4L7 21z" />
          <path d="m7 13 2 2M10 10l2 2M13 7l2 2" />
        </svg>
        View size chart
      </button>

      {open && (
        <div
          className={`fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm transition-opacity duration-300 md:items-center md:p-8 ${shown ? "opacity-100" : "opacity-0"}`}
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Size chart"
            onClick={(e) => e.stopPropagation()}
            className={`flex h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl transition-all duration-300 ease-out md:h-[86vh] md:flex-row md:rounded-3xl ${shown ? "translate-y-0 scale-100 opacity-100" : "translate-y-8 scale-95 opacity-0"}`}
          >
            {/* Sidebar / top tabs */}
            <aside className="shrink-0 border-b border-line bg-card md:w-64 md:border-b-0 md:border-r">
              <div className="flex items-start justify-between px-5 pt-5 md:block md:px-6 md:pt-8">
                <div>
                  <p className="eyebrow">Find your fit</p>
                  <h2 className="h-display mt-1 text-2xl text-accent md:text-3xl">
                    Size chart
                  </h2>
                  <p className="mt-1 hidden text-xs text-muted md:block">
                    All measurements in inches
                  </p>
                </div>
                <button
                  aria-label="Close"
                  onClick={() => setOpen(false)}
                  className="grid h-9 w-9 place-items-center rounded-full border border-line bg-white text-xl leading-none md:hidden"
                >
                  ×
                </button>
              </div>

              <nav
                className="flex gap-2 overflow-x-auto px-5 py-4 md:flex-col md:gap-3 md:px-6 md:py-6"
                aria-label="Size chart category"
              >
                {CHARTS.map((x, i) => (
                  <button
                    key={x.key}
                    aria-pressed={i === idx}
                    onClick={() => go(i)}
                    className={`group shrink-0 rounded-2xl border px-4 py-2.5 text-left transition md:px-4 md:py-3 ${
                      i === idx
                        ? "border-accent bg-accent text-white shadow-md"
                        : "border-line bg-white hover:border-accent"
                    }`}
                  >
                    <span className="block text-sm font-semibold text-black">
                      {x.label}
                    </span>
                    <span
                      className={`hidden text-xs md:block ${i === idx ? "text-white/80" : "text-muted"}`}
                    >
                      {x.note}
                    </span>
                  </button>
                ))}
              </nav>

              <p className="mt-auto hidden px-6 pb-6 text-xs leading-relaxed text-muted md:block">
                Between two sizes? We recommend choosing the larger one for a
                comfortable fit.
              </p>
            </aside>

            {/* Viewer */}
            <section className="relative flex min-h-0 flex-1 flex-col bg-white">
              <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 md:px-6">
                <p className="text-sm font-medium text-black">
                  {c.label}
                  <span className="text-muted">
                    · {idx + 1} / {CHARTS.length}
                  </span>
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setZoom(!zoom)}
                    className="rounded-full border border-line px-3 py-1.5 text-xs hover:border-accent text-black"
                  >
                    {zoom ? "Fit to screen" : "Zoom in"}
                  </button>
                  <button
                    aria-label="Close"
                    onClick={() => setOpen(false)}
                    className="hidden h-9 w-9 place-items-center rounded-full border border-line text-xl leading-none hover:border-accent md:grid text-black"
                  >
                    ×
                  </button>
                </div>
              </div>

              <div className="relative min-h-0 flex-1 overflow-auto bg-card/50 p-3 md:p-6">
                <div
                  className={`mx-auto transition-all duration-300 ${zoom ? "w-[170%] max-w-none md:w-[150%]" : "w-full max-w-3xl"}`}
                >
                  <Image
                    key={c.key}
                    src={`/size-charts/${c.key}.jpeg`}
                    alt={`Size chart for ${c.label}`}
                    width={c.w}
                    height={c.h}
                    sizes="(min-width: 1024px) 1400px, 100vw"
                    quality={90}
                    priority
                    onClick={() => setZoom(!zoom)}
                    className={`h-auto w-full rounded-xl border border-line bg-white shadow-sm ${zoom ? "cursor-zoom-out" : "cursor-zoom-in"}`}
                  />
                </div>
              </div>

              {/* Prev / Next */}
              <button
                aria-label="Previous chart"
                onClick={() => go(idx - 1)}
                className="absolute left-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-line bg-white/95 text-xl shadow-md transition hover:border-accent md:grid"
              >
                ‹
              </button>
              <button
                aria-label="Next chart"
                onClick={() => go(idx + 1)}
                className="absolute right-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-line bg-white/95 text-xl shadow-md transition hover:border-accent md:grid"
              >
                ›
              </button>

              <p className="border-t border-line px-4 py-2.5 text-center text-xs text-muted md:hidden">
                Tap the chart to zoom · Between sizes? Choose the larger one.
              </p>
            </section>
          </div>
        </div>
      )}
    </>
  );
}
