import { Bone, SkeletonCard, SkeletonPage } from "@/components/app/page-skeleton";

/**
 * The stage card (stage-card.tsx), at the height it has with seven stages:
 * how many there are isn't known yet. A list on a phone, a line from `md` up.
 */
function StageCardSkeleton() {
  return (
    <div className="flex h-[471px] flex-col rounded-card border border-line-200 bg-white md:h-[364px]">
      <div className="flex-1 px-5 pt-5 sm:px-6 sm:pt-6">
        <Bone className="h-7 w-44 sm:h-8" />
        <div className="mt-9 space-y-[30px] md:hidden">
          {Array.from({ length: 7 }, (_, i) => (
            <Bone key={i} className="h-4 w-1/2" />
          ))}
        </div>
        <Bone className="mt-20 h-3 w-full max-md:hidden" />
      </div>
      <div className="flex h-[53px] items-center justify-center border-t border-line-200">
        <Bone className="h-4 w-32" />
      </div>
    </div>
  );
}

// The overview's stage, documents, details and activity cards.
export default function OverviewLoading() {
  return (
    <SkeletonPage width="960">
      <div className="mt-6 space-y-6">
        <StageCardSkeleton />
        <Bone className="h-[420px] w-full rounded-card sm:h-[270px]" />
        <Bone className="mx-auto h-11 w-72 max-w-full" />
        <SkeletonCard lines={8} />
        <SkeletonCard lines={2} />
      </div>
    </SkeletonPage>
  );
}
