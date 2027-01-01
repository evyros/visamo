import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { getAppDictionary } from "@/i18n/app-locale";
import { PROCESS_OPENED_COOKIE } from "@/lib/device-flags";
import { requireUser } from "@/lib/session";
import { SectionShell } from "@/components/app/section-shell";

/** When "Your process" was added. It's only new to people who signed up before it. */
const PROCESS_ADDED = new Date("2026-12-26T15:30:00+02:00");

export default async function FileLayout({ children }: { children: ReactNode }) {
  const [t, user, cookieJar] = await Promise.all([getAppDictionary(), requireUser(), cookies()]);
  const processIsNew = user.createdAt < PROCESS_ADDED && !cookieJar.has(PROCESS_OPENED_COOKIE);
  return (
    <SectionShell
      pages={{
        label: t.app.file.nav,
        items: [
          { href: "/file", label: t.app.file.overview, icon: "compass" },
          {
            href: "/file/process",
            label: t.app.file.process,
            icon: "path",
            tag: processIsNew ? { label: t.app.file.new, cookie: PROCESS_OPENED_COOKIE } : undefined,
          },
          { href: "/file/documents", label: t.app.file.documents, icon: "file" },
        ],
      }}
    >
      {children}
    </SectionShell>
  );
}
