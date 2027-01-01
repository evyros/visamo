import { Bone } from "@/components/app/page-skeleton";

// The whole chat section while it renders: the sidebar (a drawer bar below
// `lg`, as in section-shell.tsx), a new chat's greeting and the message box.
//
// The section lives in the (conversation) group so this boundary sits above
// the chat id: a loading boundary is replaced whenever the segment under it
// changes, and here that's always (conversation). So it shows on the way in
// from another section, but not when a new chat moves to /chat/<id> after its
// first answer (chat-view.tsx), which would flash it over the answer.
export default function ChatLoading() {
  return (
    <div aria-busy="true" className="flex min-h-0 flex-1 motion-safe:animate-pulse">
      <div className="hidden w-64 shrink-0 flex-col gap-6 border-e border-line-200 bg-white p-4 lg:flex">
        <Bone className="h-9 w-full rounded-[10px]" />
        <div className="space-y-3 px-1">
          <Bone className="h-4 w-16" />
          {["w-full", "w-4/5", "w-11/12", "w-3/4"].map((width, i) => (
            <Bone key={i} className={`h-5 ${width}`} />
          ))}
        </div>
        <div className="mt-auto space-y-2 border-t border-line-200 px-1 pt-4">
          <Bone className="h-4 w-32" />
          <Bone className="h-5 w-24" />
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-12 shrink-0 items-center gap-3 border-b border-line-200 bg-white px-4 lg:hidden">
          <Bone className="size-6" />
          <Bone className="h-5 w-20" />
        </div>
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
        <div className="mx-auto w-full max-w-[768px] px-4 pt-4 pb-3 sm:px-6">
          <Bone className="h-[58px] w-full rounded-2xl sm:h-[106px]" />
          <Bone className="mx-auto mt-2 hidden h-4 w-full max-w-xl sm:block" />
        </div>
      </div>
    </div>
  );
}
