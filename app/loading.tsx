import ContentCardSkeleton from "@/components/content-card-skeleton"

export default function Loading() {
  return (
    <div className="flex min-h-screen w-full max-w-full min-w-0 flex-col items-center gap-4 overflow-x-hidden px-4 pt-20 sm:px-8">
      <div className="mt-8 flex w-full max-w-6xl min-w-0 flex-col items-center gap-5 px-1 text-sm sm:px-0">
        <div className="h-14 w-64 max-w-full animate-pulse bg-muted md:h-20 md:w-96" />
        <div className="flex w-full max-w-lg flex-col items-center gap-2 md:items-start">
          <div className="h-4 w-full animate-pulse bg-muted" />
          <div className="h-4 w-11/12 animate-pulse bg-muted" />
          <div className="h-4 w-3/4 animate-pulse bg-muted" />
        </div>
      </div>

      <div className="mb-16 grid w-full max-w-6xl min-w-0 grid-cols-1 gap-4 px-0 py-12 md:grid-cols-3 md:gap-6">
        <ContentCardSkeleton labelWidthClass="w-24" />
        <ContentCardSkeleton labelWidthClass="w-36" />
        <ContentCardSkeleton labelWidthClass="w-32" />
      </div>

      <div className="mx-auto mt-8 mb-20 w-full max-w-2xl border-y border-foreground/15 px-6 py-12">
        <div className="mx-auto h-3 w-24 animate-pulse bg-muted" />
        <div className="mx-auto my-5 flex max-w-lg flex-col items-center gap-2">
          <div className="h-7 w-full animate-pulse bg-muted md:h-8" />
          <div className="h-7 w-4/5 animate-pulse bg-muted md:h-8" />
        </div>
        <div className="mx-auto flex max-w-sm flex-col items-center justify-center gap-4">
          <div className="h-10 w-full max-w-xs animate-pulse bg-muted" />
          <div className="h-10 w-32 animate-pulse bg-muted" />
        </div>
      </div>
    </div>
  )
}
