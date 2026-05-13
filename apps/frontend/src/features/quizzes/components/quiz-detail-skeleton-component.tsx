import { Skeleton } from "@/components/ui/skeleton-component";

export function QuizDetailSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col relative overflow-x-hidden">
      {/* Header Panel Skeleton */}
      <div className="sticky top-0 z-40 bg-white border-b border-slate-200/60 shadow-sm px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Skeleton className="h-8 w-8 rounded-lg shrink-0" />
          <Skeleton className="h-6 w-48 md:w-64" />
        </div>
        <div className="flex items-center gap-3">
          <Skeleton className="hidden md:block h-5 w-24" />
          <Skeleton className="h-8 w-20 md:w-28 rounded-lg" />
        </div>
      </div>

      {/* Main Workspace Body Skeleton */}
      <main className="flex-1 container mx-auto px-4 py-6 md:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Navigation Grid (Sidebar) Skeleton */}
        <div className="lg:col-span-3 space-y-6 lg:sticky lg:top-24">
          <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm space-y-5">
            <Skeleton className="h-4 w-32" />
            <div className="grid grid-cols-5 gap-2">
              {Array.from({ length: 15 }).map((_, i) => (
                <Skeleton key={i} className="aspect-square rounded-lg" />
              ))}
            </div>
            <Skeleton className="h-10 w-full rounded-xl" />
          </div>
        </div>

        {/* Question Display Card (Main Area) Skeleton */}
        <div className="lg:col-span-9 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/60 p-6 md:p-10 shadow-sm space-y-8">
            <div className="flex justify-between items-center">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-32" />
            </div>
            
            <div className="space-y-3">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-3/4" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-20 rounded-2xl" />
              ))}
            </div>

            <div className="pt-8 border-t border-slate-100 flex justify-between">
              <Skeleton className="h-10 w-32 rounded-xl" />
              <Skeleton className="h-10 w-32 rounded-xl" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default QuizDetailSkeleton;
