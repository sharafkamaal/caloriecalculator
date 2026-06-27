'use client';
import { Plus } from 'lucide-react';
import { HalalBadge } from './HalalBadge';
import type { FoodItem } from '@/types';

interface FoodCardProps {
  food: FoodItem;
  servingGrams?: number;
  onAdd?: (food: FoodItem) => void;
}

export function FoodCard({ food, servingGrams = 100, onAdd }: FoodCardProps) {
  const ratio = servingGrams / 100;
  const calories = Math.round(food.caloriesPer100g * ratio);
  const protein = Math.round(food.proteinG * ratio * 10) / 10;
  const carbs = Math.round(food.carbsG * ratio * 10) / 10;
  const fat = Math.round(food.fatG * ratio * 10) / 10;

  return (
    <div className="flex items-center justify-between p-4 rounded-2xl bg-[#141414] border border-white/[0.06] hover:border-primary/30 transition-colors">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-1">
          <h4 className="font-medium text-white text-sm">{food.name}</h4>
          {food.nameLocal && (
            <span className="text-slate-400 text-xs">{food.nameLocal}</span>
          )}
          <HalalBadge isHalal={food.isHalal} size="sm" />
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span className="font-mono font-semibold text-white">{calories} kcal</span>
          <span>per {servingGrams}g</span>
          {food.category && (
            <span className="text-primary">{food.category}</span>
          )}
        </div>
        <div className="flex gap-3 mt-1.5 text-xs">
          <span className="text-blue-400">P {protein}g</span>
          <span className="text-orange-400">C {carbs}g</span>
          <span className="text-purple-400">F {fat}g</span>
        </div>
      </div>
      {onAdd && (
        <button
          onClick={() => onAdd(food)}
          className="ml-3 flex-shrink-0 w-9 h-9 rounded-full bg-primary/20 hover:bg-primary text-primary hover:text-black flex items-center justify-center transition-colors"
        >
          <Plus size={18} />
        </button>
      )}
    </div>
  );
}
