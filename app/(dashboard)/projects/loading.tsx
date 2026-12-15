// Powered By Vistech Force
export default function Loading() {
  return (
    <div className="space-y-4 p-6">
      <div className="flex justify-between">
        <div className="h-9 w-48 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
        <div className="h-9 w-32 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
      </div>
      {[...Array(5)].map((_, i) => (
        <div key={i} className="h-20 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
      ))}
    </div>
  );
}
