"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/icons";
import { SectionPills, SidebarNav, type NavItem } from "./app-nav";

const CloseDrawerContext = createContext<() => void>(() => {});

/** In a `sidebar`: closes the drawer it's in, for a link that shouldn't wait for its page. Does nothing from `lg` up. */
export const useCloseDrawer = () => useContext(CloseDrawerContext);

// A section's sidebar and its page. The sidebar sits on the start edge from
// `lg` up. Below that, a section that's just pages (`pages`) shows them as
// pills above the page; any other sidebar (`sidebar`) becomes a drawer, opened
// from a bar above the page. The page scrolls on its own, so the sidebar and
// top bar stay put.
export function SectionShell({
  pages,
  sidebar: drawerSidebar,
  title,
  labels,
  cover,
  children,
}: {
  /** The section's pages: a sidebar from `lg` up, pills below. */
  pages?: { label: string; items: NavItem[] };
  /** Anything else in the sidebar: a drawer below `lg`. */
  sidebar?: ReactNode;
  /** With `sidebar`: shown in the bar that opens the drawer. */
  title?: string;
  /** With `sidebar`: the drawer buttons' names. */
  labels?: { open: string; close: string };
  /** With `sidebar`: shown over the page below `lg`, while the page a link in the drawer opens is loading. */
  cover?: ReactNode;
  children: ReactNode;
}) {
  const sidebar = pages ? <SidebarNav label={pages.label} items={pages.items} /> : drawerSidebar;
  const drawer = !pages && drawerSidebar != null;
  // The page the drawer was opened on: it closes when that changes. Not by
  // setting state while rendering: React renders the next page ahead of showing
  // it, and would then take the drawer for closed and ignore a tap to close it.
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const pathname = usePathname();
  const open = openedOn === pathname;
  const toggleRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);

  function close() {
    setOpenedOn(null);
    toggleRef.current?.focus();
  }

  // Below `lg`, the page can't be used while the drawer or the cover is over it.
  const covered = open || (drawer && !!cover);
  useEffect(() => {
    const page = document.getElementById("main");
    if (!covered || !page) return;
    const wide = window.matchMedia("(min-width: 64rem)");
    const update = () => {
      page.inert = !wide.matches;
    };
    update();
    wide.addEventListener("change", update);
    return () => {
      page.inert = false;
      wide.removeEventListener("change", update);
    };
  }, [covered]);

  useEffect(() => {
    if (!open) return;
    drawerRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpenedOn(null);
      toggleRef.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    // Past `lg` the sidebar is no longer a drawer.
    const wide = window.matchMedia("(min-width: 64rem)");
    const onResize = () => wide.matches && setOpenedOn(null);
    wide.addEventListener("change", onResize);
    return () => {
      // Closed by a new page: coming back to this one must not open it again.
      setOpenedOn(null);
      document.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onResize);
    };
  }, [open]);

  return (
    <div className="flex min-h-0 flex-1">
      {pages && (
        // w-64 matches the logo area in app-header.tsx.
        <aside className="hidden w-64 shrink-0 flex-col overflow-y-auto border-e border-line-200 bg-white p-4 lg:flex">
          {sidebar}
        </aside>
      )}
      {drawer && (
        <>
          {open && <div className="fixed inset-0 z-40 bg-navy-900/30 lg:hidden" onClick={close} />}
          {/* w-64 matches the logo area in app-header.tsx. */}
          <aside
            ref={drawerRef}
            id="section-sidebar"
            className={`flex w-64 shrink-0 flex-col overflow-y-auto border-e border-line-200 bg-white p-4 max-lg:fixed max-lg:inset-y-0 max-lg:start-0 max-lg:z-50 max-lg:w-72 max-lg:max-w-[85vw] max-lg:shadow-soft max-lg:transition-[translate,visibility] ${
              open ? "" : "max-lg:invisible max-lg:-translate-x-full max-lg:rtl:translate-x-full"
            }`}
          >
            <div className="mb-2 flex justify-end lg:hidden">
              <button
                type="button"
                aria-label={labels?.close}
                onClick={close}
                className="inline-flex size-10 items-center justify-center rounded-lg text-navy-900 hover:bg-navy-900/5"
              >
                <Icon name="x" className="size-6" />
              </button>
            </div>
            <CloseDrawerContext value={close}>{sidebar}</CloseDrawerContext>
          </aside>
        </>
      )}
      <div className="relative flex min-w-0 flex-1 flex-col">
        {pages && <SectionPills label={pages.label} items={pages.items} />}
        {drawer && (
          <div className="flex h-12 shrink-0 items-center gap-2 border-b border-line-200 bg-white px-2 lg:hidden">
            <button
              ref={toggleRef}
              type="button"
              aria-label={labels?.open}
              aria-expanded={open}
              aria-controls="section-sidebar"
              onClick={() => setOpenedOn(pathname)}
              className="inline-flex size-10 items-center justify-center rounded-lg text-navy-900 hover:bg-navy-900/5"
            >
              <Icon name="menu" className="size-6" />
            </button>
            <span className="font-semibold text-navy-900">{title}</span>
          </div>
        )}
        {/* relative: absolutely positioned content (like sr-only inputs) stays
            inside this scrolling area instead of stretching the window. */}
        <main id="main" tabIndex={-1} className="relative min-h-0 flex-1 overflow-y-auto focus:outline-none">
          <div aria-hidden="true" className="tilted-dots page-dots -z-10" />
          {children}
        </main>
        {/* Under the bar that opens the drawer (h-12). */}
        {drawer && cover && <div className="absolute inset-x-0 top-12 bottom-0 z-10 overflow-hidden bg-sand-50 lg:hidden">{cover}</div>}
      </div>
    </div>
  );
}
