"use client";
import { useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { useAdminGetQuery, useAdminSaveMutation } from "@/lib/api";
import { PageTitle } from "@/components/admin/ui";
import { toast } from "@/lib/slices";
import { errMsg } from "@/lib/fmt";
import {
  BODY_FONTS,
  COLOR_GROUPS,
  DEFAULT_THEME,
  HEADING_FONTS,
  HEX,
  PRESETS,
  fontHref,
  normalizeTheme,
  themeToCss,
} from "@/lib/theme";

const full = (v) =>
  /^#[0-9a-f]{3}$/i.test(v) ? `#${v[1]}${v[1]}${v[2]}${v[2]}${v[3]}${v[3]}` : v;

function ColorRow({ label, value, onChange }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  return (
    <div className="flex items-center gap-3">
      <input
        type="color"
        aria-label={label}
        value={HEX.test(value) ? full(value) : "#000000"}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-11 shrink-0 cursor-pointer border border-line bg-transparent p-0.5"
      />
      <span className="min-w-0 flex-1 truncate text-sm">{label}</span>
      <input
        aria-label={`${label} hex`}
        maxLength={7}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          if (HEX.test(e.target.value)) onChange(e.target.value);
        }}
        className={`input !w-24 !px-2 !py-1 font-mono text-xs ${HEX.test(text) ? "" : "!border-red-400"}`}
      />
    </div>
  );
}

const Slider = ({ label, value, min, max, step = 1, onChange, show }) => (
  <div>
    <label className="label flex justify-between">
      <span>{label}</span>
      <span className="normal-case tracking-normal text-fg">
        {show ? show(value) : `${value}px`}
      </span>
    </label>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full accent-[var(--accent)]"
    />
  </div>
);

export default function ThemePage() {
  const { data } = useAdminGetQuery("settings/theme");
  const [save, { isLoading }] = useAdminSaveMutation();
  const d = useDispatch();
  const saved = useMemo(() => normalizeTheme(data), [data]);
  const [draft, setDraft] = useState(DEFAULT_THEME);
  useEffect(() => {
    if (data !== undefined) setDraft(saved);
  }, [data, saved]);
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);

  // Live preview: the draft is applied to the whole app while you edit, and removed when you leave.
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = themeToCss(draft);
    document.head.appendChild(style);
    const href = fontHref(draft);
    let link = null;
    if (href) {
      link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      document.head.appendChild(link);
    }
    return () => {
      style.remove();
      link?.remove();
    };
  }, [draft]);

  const setColor = (k, v) =>
    setDraft((t) => ({
      ...t,
      preset: "Custom",
      colors: { ...t.colors, [k]: v },
    }));
  const applyPreset = (name) =>
    setDraft((t) => ({ ...t, preset: name, colors: { ...PRESETS[name] } }));
  const persist = async (value, msg) => {
    try {
      await save({
        path: "settings/theme",
        method: "PUT",
        body: { value },
      }).unwrap();
      d(toast(msg));
    } catch (x) {
      d(toast(errMsg(x)));
    }
  };
  const reset = () => {
    if (confirm("Reset the theme to the original Midnight Blush look?"))
      persist(DEFAULT_THEME, "Theme reset.");
  };

  return (
    <>
      <PageTitle
        action={
          <div className="flex flex-wrap gap-2">
            <button className="btn-ghost" onClick={reset}>
              Reset
            </button>
            {dirty && (
              <button className="btn-ghost" onClick={() => setDraft(saved)}>
                Discard
              </button>
            )}
            <button
              className="btn"
              disabled={!dirty || isLoading}
              onClick={() =>
                persist(
                  draft,
                  "Theme saved. It goes live on the store within about 20 seconds.",
                )
              }
            >
              {isLoading ? "Saving…" : "Save theme"}
            </button>
          </div>
        }
      >
        Theme & colours
      </PageTitle>
      <p className="mb-6 max-w-xl text-sm text-muted">
        Changes preview instantly across this admin. Press Save to publish them
        to the storefront.
      </p>

      <section className="panel mb-4">
        <h2 className="eyebrow mb-4">Presets</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {Object.entries(PRESETS).map(([name, c]) => (
            <button
              key={name}
              onClick={() => applyPreset(name)}
              aria-pressed={draft.preset === name}
              className={`overflow-hidden border-2 text-left transition ${draft.preset === name ? "border-accent" : "border-line hover:border-fg"}`}
            >
              <div className="h-10" style={{ background: c.bg }} />
              <div className="flex h-5">
                <span className="flex-1" style={{ background: c.surface }} />
                <span className="flex-1" style={{ background: c.accent }} />
                <span className="flex-1" style={{ background: c.btn }} />
                <span className="flex-1" style={{ background: c.heroBg }} />
              </div>
              <p className="p-2 text-xs">{name}</p>
            </button>
          ))}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        {COLOR_GROUPS.map((g) => (
          <section key={g.title} className="panel">
            <h2 className="eyebrow mb-4">{g.title}</h2>
            <div className="grid gap-3">
              {g.items.map(([k, label]) => (
                <ColorRow
                  key={k}
                  label={label}
                  value={draft.colors[k]}
                  onChange={(v) => setColor(k, v)}
                />
              ))}
            </div>
          </section>
        ))}

        <section className="panel lg:col-span-2">
          <h2 className="eyebrow mb-4">Shape & typography</h2>
          <div className="grid gap-5 md:grid-cols-2">
            <Slider
              label="Card, input and image corner radius"
              min={0}
              max={24}
              value={draft.radius}
              onChange={(v) => setDraft({ ...draft, radius: v })}
            />
            <Slider
              label="Button corner radius"
              min={0}
              max={100}
              value={Math.min(100, draft.buttonRadius)}
              show={(v) => (v >= 100 ? "Pill" : `${v}px`)}
              onChange={(v) =>
                setDraft({ ...draft, buttonRadius: v >= 100 ? 999 : v })
              }
            />
            <div>
              <label className="label" htmlFor="ff">
                Body font
              </label>
              <select
                id="ff"
                className="input"
                value={draft.fontFamily}
                onChange={(e) =>
                  setDraft({ ...draft, fontFamily: e.target.value })
                }
              >
                {BODY_FONTS.map((f) => (
                  <option key={f}>{f}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="hf">
                Heading font
              </label>
              <select
                id="hf"
                className="input"
                value={draft.headingFont}
                onChange={(e) =>
                  setDraft({ ...draft, headingFont: e.target.value })
                }
              >
                {HEADING_FONTS.map((f) => (
                  <option key={f}>{f}</option>
                ))}
              </select>
            </div>
            <Slider
              label="Maximum content width"
              min={1000}
              max={1600}
              step={50}
              value={draft.containerMax}
              onChange={(v) => setDraft({ ...draft, containerMax: v })}
            />
          </div>
        </section>
      </div>

      <section className="panel mt-4">
        <h2 className="eyebrow mb-4">Preview</h2>
        <div
          className="overflow-hidden border border-line"
          style={{ borderRadius: "var(--radius)" }}
        >
          <div className="flex items-center justify-between border-b border-line bg-bg px-5 py-3">
            <span className="text-sm tracking-[0.3em] text-accent">
              TOOTH FAIRY
            </span>
            <span className="flex gap-4 text-[11px] uppercase tracking-wider2">
              <span>Shop</span>
              <span>Boys</span>
              <span>Girls</span>
              <span>Bag</span>
            </span>
          </div>
          <div className="bg-hero-bg px-5 py-8">
            <p className="text-[11px] uppercase tracking-wider2 text-hero-fg opacity-60">
              For boys, girls, men and women
            </p>
            <p className="h-display mt-2 max-w-md text-3xl text-hero-fg">
              Little dresses, made to be remembered.
            </p>
            <span
              className="mt-5 inline-block bg-primary px-6 py-3 text-[11px] uppercase tracking-wider2 text-white"
              style={{ borderRadius: "var(--btn-radius)" }}
            >
              Shop the collection
            </span>
          </div>
          <div className="grid gap-4 bg-bg p-5 sm:grid-cols-3">
            <div>
              <div className="grid aspect-[4/5] place-items-center bg-card text-sm text-neutral-600">
                Product image
              </div>
              <p className="mt-2 text-[15px]">Daisy Puff Frock</p>
              <p className="text-sm text-muted">1,350.00৳</p>
            </div>
            <div className="panel">
              <p className="h-display text-2xl text-accent">Heading</p>
              <p className="mt-1 text-sm text-muted">
                Secondary text sits here.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="btn">Add to bag</span>
                <span className="btn-ghost">Buy now</span>
              </div>
            </div>
            <div className="panel">
              <p className="label">Label</p>
              <div className="input">Input field</div>
              <div className="mt-3 flex gap-2">
                <span className="chip chip-on">Active</span>
                <span className="chip">Chip</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
