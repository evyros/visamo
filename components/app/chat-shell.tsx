"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, type ComponentProps, type ReactNode } from "react";
import { ButtonLink } from "@/components/ui";
import { usePendingChat, type OpeningChat } from "./chat-pending";
import { ConversationSkeleton, NewChatSkeleton } from "./chat-skeleton";
import { SectionShell, useCloseDrawer } from "./section-shell";

/**
 * The chat section's shell. Below `lg` its menu covers the page, so a tap on a
 * chat (ChatLink, NewChatLink) closes it at once and shows the chat loading,
 * not the menu until the chat is ready. From `lg` up the row tapped shows it
 * (LinkPendingHighlight).
 */
export function ChatShell(props: Omit<ComponentProps<typeof SectionShell>, "cover" | "pages">) {
  const { opening } = usePendingChat();
  return (
    <SectionShell
      {...props}
      cover={
        opening && (
          <div aria-busy="true" className="flex h-full flex-col motion-safe:animate-pulse">
            {opening === "new" ? <NewChatSkeleton /> : <ConversationSkeleton />}
          </div>
        )
      }
    />
  );
}

/** A link in the chat menu to a chat. */
export function ChatLink({ href, children, ...props }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  return (
    <Link {...props} href={href} onNavigate={useCloseDrawer()}>
      {children}
      <ReportOpening href={href} chat="chat" />
    </Link>
  );
}

/** The chat menu's button for a new chat. */
export function NewChatLink({ children }: { children: ReactNode }) {
  return (
    <ButtonLink href="/chat" size="sm" icon="compose" onNavigate={useCloseDrawer()}>
      {children}
      <ReportOpening href="/chat" chat="new" />
    </ButtonLink>
  );
}

/** Tells the shell while the chat its link opens is loading, unless it's the one on screen already. */
function ReportOpening({ href, chat }: { href: string; chat: OpeningChat }) {
  const onScreen = usePathname() === href;
  const { pending } = useLinkStatus();
  const { setOpening } = usePendingChat();
  // Before the paint, so the loading screen never shows over the chat that's ready.
  useLayoutEffect(() => {
    if (!pending || onScreen) return;
    setOpening(chat);
    return () => setOpening(null);
  }, [pending, onScreen, chat, setOpening]);
  return null;
}
