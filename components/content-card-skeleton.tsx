type ContentCardSkeletonProps = {
  labelWidthClass?: string
}

export default function ContentCardSkeleton({
  labelWidthClass = "w-28",
}: ContentCardSkeletonProps) {
  return (
    <article className="home-card w-full overflow-hidden rounded-lg border border-foreground/10 bg-card shadow-[0_14px_35px_-24px_rgba(20,15,10,0.55)]">
      <div className="relative aspect-4/5 w-full animate-pulse bg-muted">
        <div
          className={`absolute bottom-6 left-6 h-8 animate-pulse bg-foreground/15 ${labelWidthClass}`}
        />
      </div>
    </article>
  )
}
