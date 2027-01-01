import { Bone } from "./page-skeleton";

// What the chat page shows while it loads, laid out like chat-view.tsx: on the
// way in from another section (chat/loading.tsx), and on a phone, between chats
// (chat-shell.tsx). Each fills a flex column.

/** A new chat: the greeting, the suggested questions and the message box. */
export function NewChatSkeleton() {
  return (
    <>
      <div className="mx-auto flex w-full max-w-[768px] flex-1 flex-col items-center justify-center px-4 pt-6 pb-2 sm:px-6 sm:pt-16 sm:pb-10">
        {/* As in chat-view.tsx: on a phone the drawing is beside the greeting, and
            the legal note is under the questions instead of under the box. */}
        <div className="flex items-center gap-2.5 sm:flex-col sm:gap-5">
          <Bone className="h-9 w-10 shrink-0 rounded-xl sm:h-20 sm:w-[88px] sm:rounded-2xl" />
          <Bone className="h-8 w-56 sm:h-10 sm:w-80" />
        </div>
        <Bone className="mt-3 h-4 w-full max-w-md sm:mt-4 sm:h-5" />
        <Bone className="mt-2 h-4 w-3/4 max-w-xs sm:h-5" />
        <div className="mt-7 flex w-full max-w-xl flex-col gap-2 sm:mt-9 sm:gap-2.5">
          {[0, 1, 2].map((i) => (
            <Bone key={i} className="h-[50px] w-full rounded-2xl sm:h-[54px]" />
          ))}
        </div>
        <Bone className="mt-5 h-4 w-64 sm:hidden" />
      </div>
      <MessageBox />
    </>
  );
}

/** A chat with messages: it opens at its end, so they stand on the message box. */
export function ConversationSkeleton() {
  return (
    <>
      <div className="mx-auto flex min-h-0 w-full max-w-[768px] flex-1 flex-col justify-end gap-6 overflow-hidden px-4 pb-6 sm:px-6">
        {[
          ["w-full", "w-11/12", "w-3/5"],
          ["w-full", "w-full", "w-10/12", "w-2/5"],
        ].map((answer, i) => (
          <div key={i} className="flex shrink-0 flex-col gap-6">
            <Bone className={`h-12 self-end rounded-2xl rounded-ee-md ${i ? "w-1/2" : "w-3/5"}`} />
            <div className="flex gap-3">
              <Bone className="size-8 shrink-0 rounded-[9px]" />
              <div className="flex-1 space-y-3 pt-2">
                {answer.map((width, line) => (
                  <Bone key={line} className={`h-4 ${width}`} />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
      <MessageBox />
    </>
  );
}

function MessageBox() {
  return (
    <div className="mx-auto w-full max-w-[768px] px-4 pt-4 pb-3 sm:px-6">
      <Bone className="h-[58px] w-full rounded-2xl sm:h-[106px]" />
      <Bone className="mx-auto mt-2 hidden h-4 w-full max-w-xl sm:block" />
    </div>
  );
}
