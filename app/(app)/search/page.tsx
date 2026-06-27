'use client';
import { useState, useMemo } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';

import { FoodCard } from '@/components/shared/FoodCard';
import { mockFoods } from '@/lib/mock/data';
import { useAppStore } from '@/store/useAppStore';
import type { FoodItem, MealLog, MealType } from '@/types';

const CATEGORIES = ['All', 'Protein', 'Indian', 'Middle Eastern', 'Grains', 'Fruits', 'Vegetables', 'Dairy', 'Supplements', 'Snacks', 'Beverages'];

export default function SearchPage() {
  const { addMealLog, profile } = useAppStore();
  const [query, setQuery] = useState('');
  const [halalOnly, setHalalOnly] = useState(profile.halalMode);
  const [activeCategory, setActiveCategory] = useState('All');
  const [added, setAdded] = useState<Set<string>>(new Set());

  const results = useMemo(() => {
    return mockFoods.filter((f) => {
      const matchesQuery =
        !query ||
        f.name.toLowerCase().includes(query.toLowerCase()) ||
        f.nameLocal?.includes(query) ||
        f.aliases?.some((a) => a.toLowerCase().includes(query.toLowerCase()));
      const matchesHalal = !halalOnly || f.isHalal === true;
      const matchesCategory = activeCategory === 'All' || f.category === activeCategory;
      return matchesQuery && matchesHalal && matchesCategory;
    });
  }, [query, halalOnly, activeCategory]);

  const handleAdd = (food: FoodItem) => {
    const defaultServing = food.servingSizes[0] ?? { label: '100g', grams: 100 };
    const ratio = defaultServing.grams / 100;
    const newLog: MealLog = {
      id: `log-${Date.now()}`,
      userId: 'user-1',
      mealType: 'snack' as MealType,
      loggedAt: new Date().toISOString(),
      logDate: new Date().toISOString().split('T')[0],
      totalCalories: Math.round(food.caloriesPer100g * ratio),
      totalProteinG: Math.round(food.proteinG * ratio * 10) / 10,
      totalCarbsG: Math.round(food.carbsG * ratio * 10) / 10,
      totalFatG: Math.round(food.fatG * ratio * 10) / 10,
      logMethod: 'manual',
      items: [{
        id: `item-${Date.now()}`,
        foodId: food.id,
        foodName: food.name,
        portionLabel: defaultServing.label,
        quantityG: defaultServing.grams,
        calories: Math.round(food.caloriesPer100g * ratio),
        proteinG: Math.round(food.proteinG * ratio * 10) / 10,
        carbsG: Math.round(food.carbsG * ratio * 10) / 10,
        fatG: Math.round(food.fatG * ratio * 10) / 10,
        isHalal: food.isHalal,
      }],
    };
    addMealLog(newLog);
    setAdded((prev) => new Set(prev).add(food.id));
    setTimeout(() => setAdded((prev) => { const s = new Set(prev); s.delete(food.id); return s; }), 2000);
  };

  return (
    <div className="min-h-screen bg-[#0F0F0F] px-4 py-4 lg:px-8 lg:py-8">
      <div className="max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold text-white">Food Search</h1>
            <p className="text-slate-500 text-sm mt-1">Search from 15,000+ foods including Indian & Middle Eastern cuisine</p>
          </div>
        </div>

        {/* Search input */}
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search biryani, chicken, oats..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#141414] border border-white/[0.08] text-white placeholder:text-slate-500 focus:outline-none focus:border-primary/60 text-sm"
          />
        </div>

        {/* Filters row */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setHalalOnly(!halalOnly)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-pill text-xs font-medium border transition-colors ${
              halalOnly
                ? 'bg-green-500/20 border-green-500/50 text-green-400'
                : 'bg-surface border-border text-slate-400'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-current" />
            Halal Only
          </button>
          <div className="flex items-center gap-1 text-slate-400 text-xs">
            <SlidersHorizontal size={14} />
            <span>{results.length} results</span>
          </div>
        </div>

        {/* Category chips */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-pill text-xs font-medium border transition-colors ${
                activeCategory === cat
                  ? 'bg-primary/20 border-primary/50 text-primary'
                  : 'bg-surface border-border text-slate-400 hover:border-slate-500'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Results */}
        {results.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <p className="text-4xl mb-3">🔍</p>
            <p className="font-medium text-white">No results found</p>
            <p className="text-sm mt-1">Try a different spelling or snap a photo</p>
          </div>
        ) : (
          <div className="space-y-2">
            {results.map((food) => (
              <div key={food.id} className="relative">
                {added.has(food.id) && (
                  <div className="absolute inset-0 rounded-card bg-green-500/10 border border-green-500/30 flex items-center justify-center z-10">
                    <span className="text-green-400 text-sm font-medium">✓ Added to log</span>
                  </div>
                )}
                <FoodCard
                  food={food}
                  servingGrams={food.servingSizes[0]?.grams ?? 100}
                  onAdd={handleAdd}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
