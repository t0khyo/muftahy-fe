import { Skeleton } from '@workspace/ui/components/skeleton'

export function StaticPageSkeleton() {
  return (
    <div className="w-full" aria-busy="true" aria-live="polite">
      <div className="border-b border-border/50 bg-secondary/20 py-10 lg:py-14">
        <div className="site-container space-y-4">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-10 w-full max-w-md" />
          <Skeleton className="h-5 w-full max-w-xl" />
        </div>
      </div>

      <div className="site-container py-10 lg:py-14">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="hidden lg:col-span-4 lg:block">
            <Skeleton className="h-56 w-full rounded-2xl" />
          </div>
          <div className="space-y-6 lg:col-span-8">
            <Skeleton className="h-32 w-full rounded-2xl" />
            <Skeleton className="h-44 w-full rounded-2xl" />
            <Skeleton className="h-44 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  )
}
