'use client';

interface HalalBadgeProps {
  isHalal: boolean | null;
  size?: 'sm' | 'md';
}

export function HalalBadge({ isHalal, size = 'sm' }: HalalBadgeProps) {
  const padding = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm';

  if (isHalal === true) {
    return (
      <span className={`inline-flex items-center gap-1 rounded-full font-medium ${padding} bg-green-500/20 text-green-400 border border-green-500/30`}>
        <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
        HALAL
      </span>
    );
  }

  if (isHalal === false) {
    return (
      <span className={`inline-flex items-center gap-1 rounded-full font-medium ${padding} bg-red-500/20 text-red-400 border border-red-500/30`}>
        <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
        NOT HALAL
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-1 rounded-full font-medium ${padding} bg-slate-500/20 text-slate-400 border border-slate-500/30`}>
      <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
      UNVERIFIED
    </span>
  );
}
