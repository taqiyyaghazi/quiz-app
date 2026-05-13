import { Skeleton } from "@/components/ui/skeleton-component";
import { Navbar } from "@/components/navbar-component";

export function QuizAttemptSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col">
      <Navbar />
      <main className="container mx-auto px-4 py-8 max-w-4xl space-y-8">
        {/* Header Skeleton */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2">
            <Skeleton className="h-4 w-24 rounded-full" />
            <Skeleton className="h-10 w-64 md:w-80" />
          </div>
          <div className="flex gap-3">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-32" />
          </div>
        </div>

        {/* Stats Grid Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-32 rounded-3xl" />
          <Skeleton className="h-32 rounded-3xl" />
          <Skeleton className="h-32 rounded-3xl" />
        </div>

        {/* AI Insights Skeleton */}
        <div className="space-y-4">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-40 rounded-3xl" />
        </div>

        {/* Chart Skeleton */}
        <div className="space-y-4">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-64 rounded-3xl" />
        </div>

        {/* Review Section Skeleton */}
        <div className="space-y-4 pt-4">
          <Skeleton className="h-6 w-56" />
          <div className="space-y-4">
            <Skeleton className="h-24 rounded-2xl w-full" />
            <Skeleton className="h-24 rounded-2xl w-full" />
            <Skeleton className="h-24 rounded-2xl w-full" />
          </div>
        </div>
      </main>
    </div>
  );
}

export default QuizAttemptSkeleton;
