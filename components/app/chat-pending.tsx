"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

// A new chat the sidebar shows before the server has it: from the moment its
// first message is sent until a refresh brings the saved chat and its title.
// The chat page sets it; the sidebar shows it. And the other way around: the
// chat a link in the sidebar is opening, until it's on screen (chat-shell.tsx).

export type PendingChat = {
  /** Null until the server answers with the new chat's id. */
  id: string | null;
  /** The first message, standing in for the title. */
  title: string;
};

/** What the sidebar is opening: a chat with messages, or a new one. */
export type OpeningChat = "chat" | "new";

const PendingChatContext = createContext<{
  pending: PendingChat | null;
  setPending: (chat: PendingChat | null) => void;
  opening: OpeningChat | null;
  setOpening: (chat: OpeningChat | null) => void;
}>({ pending: null, setPending: () => {}, opening: null, setOpening: () => {} });

export function PendingChatProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<PendingChat | null>(null);
  const [opening, setOpening] = useState<OpeningChat | null>(null);
  return <PendingChatContext value={{ pending, setPending, opening, setOpening }}>{children}</PendingChatContext>;
}

export const usePendingChat = () => useContext(PendingChatContext);
