import "./globals.css";
import Providers from "@/components/Providers";
import Shell from "@/components/Shell";
import { fontHref, themeToCss } from "@/lib/theme";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export const metadata = {
  title: "Tooth Fairy — Children’s boutique",
  description:
    "Little dresses, made to be remembered. Custom orders ready in 3 days.",
};

async function getTheme() {
  try {
    const r = await fetch(`${API}/settings/public`, {
      next: { revalidate: 20 },
    });
    return r.ok ? (await r.json()).theme || null : null;
  } catch {
    return null;
  }
}

export default async function RootLayout({ children }) {
  const theme = await getTheme();
  const fonts = fontHref(theme); // empty string when "System default" fonts are chosen

  return (
    <html lang="en">
      <head>
        {fonts && (
          <>
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link
              rel="preconnect"
              href="https://fonts.gstatic.com"
              crossOrigin=""
            />
            <link rel="stylesheet" href={fonts} />
          </>
        )}
        <style dangerouslySetInnerHTML={{ __html: themeToCss(theme) }} />
      </head>
      <body>
        <Providers>
          <Shell>{children}</Shell>
        </Providers>
      </body>
    </html>
  );
}
