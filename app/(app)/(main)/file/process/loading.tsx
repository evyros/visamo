import { Bone, SkeletonPage } from "@/components/app/page-skeleton";

// The timeline: stages from side to side, or down the start side on a phone.
export default function ProcessLoading() {
  return (
    <SkeletonPage width="960" intro>
      <div className="mt-8 space-y-16 md:mt-11 md:space-y-[220px]">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className={`flex items-center gap-5 md:gap-9 md:px-[11px] ${i % 2 === 1 ? "md:flex-row-reverse" : ""}`}>
            <Bone className="size-[76px] shrink-0 rounded-full! md:size-32" />
            <div className="w-full max-w-sm space-y-3">
              <Bone className="h-7 w-3/4" />
              <Bone className="h-4 w-full" />
            </div>
          </div>
        ))}
      </div>
    </SkeletonPage>
  );
}
