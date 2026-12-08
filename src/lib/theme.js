// Single source of truth for the storefront theme.
export const DEFAULT_COLORS = {
  bg: "#17171c",
  surface: "#1f1e24",
  card: "#f7f2ef",
  line: "#2c2b33",
  fg: "#f0e9e2",
  muted: "#9a96a0",
  accent: "#e3b9a0",
  btn: "#f0e9e2",
  btnFg: "#17171c",
  primary: "#263055",
  heroBg: "#f0e7e2",
  heroFg: "#5b3a2e",
};

export const PRESETS = {
  "Midnight Blush": DEFAULT_COLORS,
  "Soft Cream": {
    bg: "#faf6f2",
    surface: "#ffffff",
    card: "#f1e8e1",
    line: "#e6dbd2",
    fg: "#3a2b27",
    muted: "#7d6d66",
    accent: "#b0624a",
    btn: "#3a2b27",
    btnFg: "#faf6f2",
    primary: "#263055",
    heroBg: "#f3e6df",
    heroFg: "#5b3a2e",
  },
  "Navy & Sand": {
    bg: "#101a33",
    surface: "#18244a",
    card: "#f4ecdf",
    line: "#2a3760",
    fg: "#f3ece0",
    muted: "#a3acc4",
    accent: "#e3c79a",
    btn: "#e3c79a",
    btnFg: "#101a33",
    primary: "#101a33",
    heroBg: "#e9dcc6",
    heroFg: "#1d2a52",
  },
  "Sage Garden": {
    bg: "#161c19",
    surface: "#1e2622",
    card: "#eef2ee",
    line: "#2b3731",
    fg: "#eaf0ea",
    muted: "#93a39a",
    accent: "#a9cfb4",
    btn: "#eaf0ea",
    btnFg: "#161c19",
    primary: "#2f4a3a",
    heroBg: "#e1ebe3",
    heroFg: "#2f4a3a",
  },
  "Rose Quartz": {
    bg: "#201519",
    surface: "#2a1c22",
    card: "#fbeef0",
    line: "#3a2830",
    fg: "#fbeaee",
    muted: "#b79aa4",
    accent: "#f0a9bb",
    btn: "#f0a9bb",
    btnFg: "#2a1c22",
    primary: "#7a2f46",
    heroBg: "#f8dde3",
    heroFg: "#7a2f46",
  },
  Cocoa: {
    bg: "#1d1512",
    surface: "#271c18",
    card: "#f3e9e1",
    line: "#3a2b25",
    fg: "#f1e6dc",
    muted: "#a8978b",
    accent: "#d9a679",
    btn: "#d9a679",
    btnFg: "#1d1512",
    primary: "#4a2c1d",
    heroBg: "#ecdccd",
    heroFg: "#4a2c1d",
  },
};

export const BODY_FONTS = [
  "System default",
  "Jost",
  "Poppins",
  "Inter",
  "Nunito",
  "Lato",
  "Montserrat",
  "DM Sans",
  "Hind Siliguri",
  "Noto Sans Bengali",
];
export const HEADING_FONTS = [
  "Same as body",
  "Italiana",
  "Playfair Display",
  "Cormorant Garamond",
  "Marcellus",
  "DM Serif Display",
  "Poppins",
  "Montserrat",
];
const SERIF = new Set([
  "Italiana",
  "Playfair Display",
  "Cormorant Garamond",
  "Marcellus",
  "DM Serif Display",
]);
const WEIGHTS = { Lato: "400;700" };

export const DEFAULT_THEME = {
  preset: "Midnight Blush",
  colors: DEFAULT_COLORS,
  radius: 0, // cards, inputs, panels, product images (px)
  buttonRadius: 0, // buttons (px, 999 = pill)
  fontFamily: "System default",
  headingFont: "Same as body",
  containerMax: 1200, // max content width (px)
};

export const COLOR_GROUPS = [
  {
    title: "Page & surfaces",
    items: [
      ["bg", "Page background"],
      ["surface", "Panels and sections"],
      ["card", "Light card"],
      ["line", "Borders"],
    ],
  },
  {
    title: "Text",
    items: [
      ["fg", "Main text"],
      ["muted", "Secondary text"],
      ["accent", "Headings accent"],
    ],
  },
  {
    title: "Buttons",
    items: [
      ["btn", "Button"],
      ["btnFg", "Button text"],
      ["primary", "Hero button"],
    ],
  },
  {
    title: "Hero banner",
    items: [
      ["heroBg", "Hero background"],
      ["heroFg", "Hero text"],
    ],
  },
];

const VAR = {
  bg: "bg",
  surface: "surface",
  card: "card",
  line: "line",
  fg: "fg",
  muted: "muted",
  accent: "accent",
  btn: "btn",
  btnFg: "btn-fg",
  primary: "primary",
  heroBg: "hero-bg",
  heroFg: "hero-fg",
};
const SYS =
  'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
export const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
const clamp = (v, lo, hi, d) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d;
};

// Accepts anything from the database (old flat format or new nested format) and returns a safe, complete theme.
export function normalizeTheme(raw) {
  const r = raw && typeof raw === "object" ? raw : {};
  const flat = {};
  for (const k of Object.keys(DEFAULT_COLORS))
    if (r[k] !== undefined) flat[k] = r[k];
  const merged = { ...DEFAULT_COLORS, ...flat, ...(r.colors || {}) };
  const colors = {};
  for (const k of Object.keys(DEFAULT_COLORS))
    colors[k] = HEX.test(merged[k]) ? merged[k] : DEFAULT_COLORS[k];
  const same = Object.entries(PRESETS).find(([, c]) =>
    Object.keys(c).every((k) => c[k].toLowerCase() === colors[k].toLowerCase()),
  );
  return {
    preset: r.preset || same?.[0] || "Custom",
    colors,
    radius: clamp(r.radius, 0, 24, DEFAULT_THEME.radius),
    buttonRadius: clamp(r.buttonRadius, 0, 999, DEFAULT_THEME.buttonRadius),
    fontFamily: BODY_FONTS.includes(r.fontFamily)
      ? r.fontFamily
      : DEFAULT_THEME.fontFamily,
    headingFont: HEADING_FONTS.includes(r.headingFont)
      ? r.headingFont
      : DEFAULT_THEME.headingFont,
    containerMax: clamp(r.containerMax, 1000, 1600, DEFAULT_THEME.containerMax),
  };
}

export function themeToCss(raw) {
  const t = normalizeTheme(raw);
  const body =
    t.fontFamily === "System default" ? SYS : `'${t.fontFamily}', ${SYS}`;
  const heading =
    t.headingFont === "Same as body"
      ? body
      : `'${t.headingFont}', ${SERIF.has(t.headingFont) ? "Georgia, serif" : SYS}`;
  let css = "html:root{";
  for (const [k, v] of Object.entries(t.colors)) css += `--${VAR[k]}:${v};`;
  css += `--radius:${t.radius}px;--btn-radius:${t.buttonRadius}px;--container:${t.containerMax}px;--font-body:${body};--font-display:${heading};}`;
  return css;
}

export function fontHref(raw) {
  const t = normalizeTheme(raw);
  const enc = (n) => n.replace(/ /g, "+");
  const fams = [];
  if (t.fontFamily !== "System default")
    fams.push(
      `${enc(t.fontFamily)}:wght@${WEIGHTS[t.fontFamily] || "400;500;600"}`,
    );
  if (t.headingFont !== "Same as body" && t.headingFont !== t.fontFamily)
    fams.push(enc(t.headingFont));
  return fams.length
    ? `https://fonts.googleapis.com/css2?${fams.map((f) => `family=${f}`).join("&")}&display=swap`
    : "";
}
