'use client';
import { Droplets } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

const GOAL = 8;

export function WaterTracker() {
  const { waterGlasses, setWaterGlasses } = useAppStore();

  const handleClick = async (i: number) => {
    const newCount = i < waterGlasses ? i : i + 1;
    setWaterGlasses(newCount); // optimistic
    // Persist to DB (fire-and-forget)
    fetch('/api/water', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amountMl: 250 }),
    }).catch(() => {});
  };

  return (
    <div className="p-4 rounded-card bg-surface border border-border">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Droplets size={18} className="text-blue-400" />
          <span className="font-medium text-white text-sm">Water</span>
        </div>
        <span className="text-sm font-mono text-slate-400">
          <span className="text-blue-400 font-semibold">{waterGlasses}</span>/{GOAL} glasses
        </span>
      </div>
      <div className="flex gap-2">
        {Array.from({ length: GOAL }).map((_, i) => (
          <button
            key={i}
            onClick={() => handleClick(i)}
            className={`flex-1 h-8 rounded-md transition-all duration-200 border ${
              i < waterGlasses
                ? 'bg-blue-500/30 border-blue-400 text-blue-300'
                : 'bg-slate-700/50 border-slate-600 text-slate-500'
            }`}
          >
            <Droplets size={14} className="mx-auto" />
          </button>
        ))}
      </div>
      <div className="mt-2 h-1.5 rounded-full bg-slate-700 overflow-hidden">
        <div
          className="h-full rounded-full bg-blue-400 transition-all duration-500"
          style={{ width: `${(waterGlasses / GOAL) * 100}%` }}
        />
      </div>
    </div>
  );
}
