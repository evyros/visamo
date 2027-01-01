import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Analytics } from "@vercel/analytics/next";
import { PostHog } from "@/components/posthog";
import { locales } from "@/i18n/config";
import { getAppDictionary, getAppLocale } from "@/i18n/app-locale";
import { fontVariables } from "@/lib/fonts";
import { site } from "@/lib/site";
import { getSession } from "@/lib/session";
import "../globals.css";

// Root layout for the app (app.visamo.co.il). The language comes from a
// cookie, not the URL (see i18n/app-locale.ts), and nothing here is indexed.

export const metadata: Metadata = {
  metadataBase: new URL(site.appUrl),
  title: { default: "Visamo", template: "%s | Visamo" },
  robots: { index: false, follow: false },
};

export default async function AppRootLayout({ children }: { children: ReactNode }) {
  const locale = await getAppLocale();
  const t = await getAppDictionary();
  const { dir, script } = locales[locale];
  const session = await getSession();
  const user = session?.user;
  // The admin signed in as a user (lib/impersonation.ts) isn't recorded.
  const impersonating = !!session?.session.impersonationId;
  const recorded = user && { id: user.id, email: user.email, name: user.name };

  return (
    <html lang={locale} dir={dir} data-script={script} data-scroll-behavior="smooth" className={fontVariables}>
      {/* dvh, like the shell in (main)/layout.tsx: min-h-screen counts a phone
          browser's bars as hidden, so the page would be taller than the shell
          and scroll behind it, lifting the bottom tabs off the screen's edge. */}
      <body className="flex min-h-dvh flex-col bg-sand-50 text-[17px] leading-relaxed sm:text-lg">
        <a
          href="#main"
          className="sr-only z-[60] rounded-md bg-navy-900 px-4 py-2 text-white focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
        >
          {t.common.skipToContent}
        </a>
        {children}
        <Analytics />
        {!impersonating && <PostHog user={recorded} />}
      </body>
    </html>
  );
}
