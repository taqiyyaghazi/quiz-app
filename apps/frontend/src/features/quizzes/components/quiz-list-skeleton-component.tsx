export function QuizListSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, idx) => (
        <div
          key={idx}
          className="flex flex-col justify-between rounded-2xl border border-slate-100 bg-slate-50/50 p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/40"
        >
          <div>
            <div className="flex items-center justify-between">
              {/* Tag skeleton */}
              <div className="h-5 w-20 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
              {/* Icon skeleton */}
              <div className="h-9 w-9 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
            </div>

            {/* Title skeleton */}
            <div className="mt-5 h-6 w-3/4 animate-pulse rounded bg-slate-200/80 dark:bg-slate-800/80" />
            {/* Description skeleton */}
            <div className="mt-3 space-y-2">
              <div className="h-3.5 w-full animate-pulse rounded bg-slate-200/60 dark:bg-slate-800/60" />
              <div className="h-3.5 w-5/6 animate-pulse rounded bg-slate-200/60 dark:bg-slate-800/60" />
              <div className="h-3.5 w-2/3 animate-pulse rounded bg-slate-200/60 dark:bg-slate-800/60" />
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100/60 dark:border-slate-800/60">
            {/* Metadata skeleton */}
            <div className="mb-4 flex items-center justify-between">
              <div className="h-3.5 w-16 animate-pulse rounded bg-slate-200/50 dark:bg-slate-800/50" />
              <div className="h-3.5 w-20 animate-pulse rounded bg-slate-200/50 dark:bg-slate-800/50" />
            </div>
            {/* Button skeleton */}
            <div className="h-10 w-full animate-pulse rounded-md bg-slate-200/80 dark:bg-slate-800/80" />
          </div>
        </div>
      ))}
    </div>
  );
}
export default QuizListSkeleton;
