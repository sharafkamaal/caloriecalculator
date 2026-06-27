'use client';
import { CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { HalalBadge } from '@/components/shared/HalalBadge';
import type { RecognizedFood } from '@/types';

interface RecognitionResultProps {
  items: RecognizedFood[];
  totalCalories: number;
  onAddToLog: (items: RecognizedFood[]) => void;
  onRescan: () => void;
}

export function RecognitionResult({ items, totalCalories, onAddToLog, onRescan }: RecognitionResultProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-green-400 text-sm font-medium">
        <CheckCircle size={16} />
        <span>{items.length} item{items.length !== 1 ? 's' : ''} recognized</span>
      </div>

      <div className="space-y-3">
        {items.map((item, i) => (
          <div key={i} className="p-4 rounded-2xl bg-[#141414] border border-white/[0.06]">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <h4 className="font-medium text-white">{item.name}</h4>
                  <HalalBadge isHalal={item.isHalal} />
                </div>
                <p className="text-slate-400 text-xs mb-2">{item.portion}</p>
                <div className="flex items-center gap-3 text-xs">
                  <span className="font-mono font-bold text-white text-sm">{item.calories} kcal</span>
                  <span className="text-blue-400">P {item.protein}g</span>
                  <span className="text-orange-400">C {item.carbs}g</span>
                  <span className="text-purple-400">F {item.fat}g</span>
                </div>
              </div>
              <div className="flex-shrink-0 text-right">
                <div
                  className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    item.confidence >= 0.8
                      ? 'bg-green-500/20 text-green-400'
                      : item.confidence >= 0.6
                      ? 'bg-yellow-500/20 text-yellow-400'
                      : 'bg-red-500/20 text-red-400'
                  }`}
                >
                  {Math.round(item.confidence * 100)}% sure
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="p-3 rounded-xl bg-[#1a1a1a] border border-white/[0.06] flex items-center justify-between">
        <span className="text-slate-400 text-sm">Total</span>
        <span className="font-mono font-bold text-white text-lg">{totalCalories} kcal</span>
      </div>

      <div className="flex items-start gap-2 p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
        <AlertCircle size={14} className="text-yellow-400 mt-0.5 flex-shrink-0" />
        <p className="text-xs text-yellow-300">Halal status is AI-estimated. Verify with product labeling.</p>
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => onAddToLog(items)}
          className="flex-1 py-3 rounded-pill bg-primary text-black font-semibold text-sm hover:bg-primary-dark transition-colors"
        >
          + Add All to Log
        </button>
        <button
          onClick={onRescan}
          className="flex items-center gap-2 px-4 py-3 rounded-pill bg-surface-2 text-white text-sm hover:bg-border transition-colors"
        >
          <RefreshCw size={16} />
          Re-scan
        </button>
      </div>
    </div>
  );
}
