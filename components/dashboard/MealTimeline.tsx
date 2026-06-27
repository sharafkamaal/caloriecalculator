'use client';
import Link from 'next/link';
import { Camera, Plus, Trash2, UtensilsCrossed } from 'lucide-react';
import { HalalBadge } from '@/components/shared/HalalBadge';
import { useAppStore } from '@/store/useAppStore';
import type { MealType } from '@/types';

const MEAL_LABELS: Record<MealType, { label: string; emoji: string }> = {
  breakfast: { label: 'Breakfast', emoji: '🌅' },
  lunch: { label: 'Lunch', emoji: '☀️' },
  dinner: { label: 'Dinner', emoji: '🌙' },
  snack: { label: 'Snack', emoji: '🍎' },
  other: { label: 'Other', emoji: '🍽️' },
};

const MEAL_ORDER: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];

export function MealTimeline() {
  const { todayLogs, removeMealLog } = useAppStore();

  const grouped = MEAL_ORDER.reduce<Record<MealType, typeof todayLogs>>((acc, type) => {
    acc[type] = todayLogs.filter((l) => l.mealType === type);
    return acc;
  }, {} as Record<MealType, typeof todayLogs>);

  return (
    <div className="space-y-3">
      {MEAL_ORDER.map((mealType) => {
        const logs = grouped[mealType];
        const { label, emoji } = MEAL_LABELS[mealType];
        const totalCal = logs.reduce((s, l) => s + l.totalCalories, 0);
        const hasLogs = logs.length > 0;

        return (
          <div key={mealType} className="rounded-card border border-border bg-surface overflow-hidden">
            {/* Meal header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border/50">
              <div className="flex items-center gap-2">
                <span className="text-lg">{emoji}</span>
                <span className="font-medium text-white text-sm">{label}</span>
                {hasLogs && (
                  <span className="text-xs font-mono text-orange-400 font-semibold">
                    {totalCal} kcal
                  </span>
                )}
              </div>
              <Link
                href="/snap"
                className="flex items-center gap-1 text-xs text-primary hover:text-primary-dark transition-colors"
              >
                <Plus size={14} />
                Add
              </Link>
            </div>

            {/* Items */}
            {hasLogs ? (
              <div className="divide-y divide-border/30">
                {logs.map((log) =>
                  log.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between px-4 py-2.5">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm text-white font-medium truncate">{item.foodName}</span>
                          <HalalBadge isHalal={item.isHalal} size="sm" />
                        </div>
                        <div className="flex gap-2 text-xs text-slate-400 mt-0.5">
                          <span>{item.portionLabel || `${item.quantityG}g`}</span>
                          <span>·</span>
                          <span className="font-mono text-white">{item.calories} kcal</span>
                          <span>·</span>
                          <span className="text-blue-400">P{item.proteinG}g</span>
                          <span className="text-orange-400">C{item.carbsG}g</span>
                          <span className="text-purple-400">F{item.fatG}g</span>
                        </div>
                      </div>
                      <button
                        onClick={() => removeMealLog(log.id)}
                        className="ml-2 text-slate-500 hover:text-red-400 transition-colors p-1"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2 px-4 py-3 text-slate-500 text-sm">
                <UtensilsCrossed size={14} />
                <span>Nothing logged yet</span>
                <Link href="/snap" className="text-primary hover:underline ml-auto text-xs flex items-center gap-1">
                  <Camera size={12} />
                  Snap a meal
                </Link>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
