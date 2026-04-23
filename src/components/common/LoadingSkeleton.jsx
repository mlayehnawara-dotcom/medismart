export function Skeleton({ className = '', rounded = 'rounded-xl' }) {
  return (
    <div className={`${rounded} animate-pulse ${className}`}
      style={{
        background: 'linear-gradient(90deg, var(--surface-soft) 25%, var(--surface-soft-2) 50%, var(--surface-soft) 75%)',
        backgroundSize: '200% 100%',
      }}
    />
  );
}

export function CardSkeleton() {
  return (
    <div className="stat-card space-y-3">
      <Skeleton className="h-10 w-10" rounded="rounded-xl" />
      <Skeleton className="h-7 w-16" />
      <Skeleton className="h-4 w-3/4" />
    </div>
  );
}

export function PatientCardSkeleton() {
  return (
    <div className="rounded-2xl p-4 space-y-3" style={{ background: 'var(--surface-strong)', border: '1px solid var(--border-soft)' }}>
      <div className="flex gap-4">
        <Skeleton className="h-16 w-16" rounded="rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-3 w-full" />
        </div>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-14" />)}
      </div>
    </div>
  );
}
