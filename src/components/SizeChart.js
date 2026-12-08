'use client';
import { useEffect } from 'react';
import { CHARTS } from '@/lib/sizeCharts';

export function SizeChartTable({ cat, highlight }) {
  const c = CHARTS[cat];
  if (!c) return null;
  const on = (s) => String(highlight) === s;
  return (
    <div className="overflow-x-auto border border-line">
      <table className="w-full min-w-[560px] border-collapse text-sm">
        <thead>
          <tr className="bg-bg">
            <th className="sticky left-0 bg-bg px-3 py-2.5 text-left text-[10px] font-normal uppercase tracking-wider2 text-muted">{c.sizeLabel}</th>
            {c.sizes.map((s) => (
              <th key={s} className={`px-3 py-2.5 text-center font-medium ${on(s) ? 'bg-accent text-bg' : ''}`}>{s}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {c.rows.map(([label, ...vals]) => (
            <tr key={label} className="border-t border-line">
              <th scope="row" className="sticky left-0 min-w-[150px] bg-surface px-3 py-2.5 text-left text-xs font-normal text-muted">{label}</th>
              {vals.map((v, i) => (
                <td key={i} className={`px-3 py-2.5 text-center ${on(c.sizes[i]) ? 'bg-bg text-accent' : ''}`}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SizeChartModal({ cat, highlight, onClose }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [onClose]);
  const c = CHARTS[cat];
  if (!c) return null;
  return (
    <div role="dialog" aria-modal="true" aria-label={`Size chart for ${c.title}`} className="fixed inset-0 z-[90] grid place-items-center bg-black/70 p-4" onClick={onClose}>
      <div className="max-h-full w-full max-w-4xl overflow-auto bg-surface p-5" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="h-display text-3xl text-accent">Size chart for {c.title}</h2>
            <p className="mt-1 text-xs text-muted">All measurements are in inches.</p>
          </div>
          <button className="btn-ghost" onClick={onClose}>Close</button>
        </div>
        <SizeChartTable cat={cat} highlight={highlight} />
      </div>
    </div>
  );
}