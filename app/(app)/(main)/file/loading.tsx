import { Bone, SkeletonCard, SkeletonPage } from "@/components/app/page-skeleton";
import { StageCard } from "@/components/app/stage-card";
import { requireCase } from "@/lib/session";
import { stageCardProps } from "./stage-card-props";

/**
 * The stage card (stage-card.tsx), at its exact size: that depends on the
 * couple's stages, dates and language, so the card itself is under the gray
 * bars, hidden. A list on a phone, a line across from `md` up.
 */
async function StageCardSkeleton() {
  const { caseId } = await requireCase();
  const card = await stageCardProps(caseId);
  return (
    <div className="relative">
      <div inert className="invisible">
        <StageCard {...card} />
      </div>
      <div className="absolute inset-0 flex flex-col rounded-card border border-line-200 bg-white">
        <div className="flex-1 px-5 pt-5 sm:px-6 sm:pt-6">
          <Bone className="h-7 w-44 sm:h-8" />
          <div className="mt-9 space-y-[30px] md:hidden">
            {card.track.map((stage) => (
              <Bone key={stage} className="h-4 w-1/2" />
            ))}
          </div>
          <Bone className="mt-20 h-3 w-full max-md:hidden" />
        </div>
        <div className="flex h-[53px] items-center justify-center border-t border-line-200">
          <Bone className="h-4 w-32" />
        </div>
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
