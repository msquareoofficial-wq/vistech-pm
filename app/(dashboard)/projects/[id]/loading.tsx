// Powered By Vistech Force
export default function Loading() {
  return (
    <div className="space-y-6 p-6">
      <div className="h-32 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
      <div className="grid grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-48 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
    </div>
  );
}
