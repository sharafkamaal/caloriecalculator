'use client';
import Link from 'next/link';
import { Camera, Plus, Flame, Zap, Droplets, TrendingUp, Dumbbell, Clock } from 'lucide-react';
import { CalorieRing } from '@/components/dashboard/CalorieRing';
import { MacroBars } from '@/components/dashboard/MacroBar';
import { useAppStore, useDailyNutrition } from '@/store/useAppStore';
import { HalalBadge } from '@/components/shared/HalalBadge';

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatDate(): string {
  return new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' });
}

export default function DashboardPage() {
  const { profile, todayLogs, workouts, caloriesBurned, waterGlasses, setWaterGlasses } = useAppStore();
  const dailyNutrition = useDailyNutrition();
  const todayWorkout = workouts[0];
  const net = dailyNutrition.totalCalories - caloriesBurned;

  return (
    <div className="p-4 lg:p-8 space-y-4 lg:space-y-8">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl lg:text-2xl font-display font-bold text-white">
            {getGreeting()}, {profile.fullName.split(' ')[0]} 👋
          </h1>
          <p className="text-slate-500 text-xs lg:text-sm mt-0.5">{formatDate()}</p>
        </div>
        <Link
          href="/snap"
          className="hidden sm:flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-black font-semibold text-sm hover:bg-primary-dark transition-colors shadow-lg shadow-primary/20"
        >
          <Plus size={16} />
          Log Meal
        </Link>
      </div>

      {/* Stats row — 2 cols on mobile, 4 on desktop */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        {[
          { label: 'Calories Eaten', value: dailyNutrition.totalCalories.toLocaleString(), unit: 'kcal', icon: Flame, color: 'text-orange-400', bg: 'bg-orange-400/10' },
          { label: 'Calories Burned', value: caloriesBurned.toLocaleString(), unit: 'kcal', icon: Zap, color: 'text-yellow-400', bg: 'bg-yellow-400/10' },
          { label: 'Net Calories', value: net.toLocaleString(), unit: 'kcal', icon: TrendingUp, color: net <= profile.dailyCalorieGoal ? 'text-green-400' : 'text-red-400', bg: net <= profile.dailyCalorieGoal ? 'bg-green-400/10' : 'bg-red-400/10' },
          { label: 'Water', value: waterGlasses.toString(), unit: '/ 8', icon: Droplets, color: 'text-blue-400', bg: 'bg-blue-400/10' },
        ].map(({ label, value, unit, icon: Icon, color, bg }) => (
          <div key={label} className="p-4 lg:p-5 rounded-2xl bg-[#141414] border border-white/[0.06] space-y-2 lg:space-y-3">
            <div className={`w-8 h-8 lg:w-10 lg:h-10 rounded-xl ${bg} flex items-center justify-center`}>
              <Icon size={17} className={color} />
            </div>
            <div>
              <p className="text-[11px] lg:text-xs text-slate-500 font-medium">{label}</p>
              <p className="text-xl lg:text-2xl font-mono font-bold text-white mt-0.5">
                {value}
                <span className="text-xs text-slate-500 font-normal ml-1">{unit}</span>
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Calorie ring + Macros — stacked on mobile, side-by-side on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        <div className="lg:col-span-1 p-5 lg:p-6 rounded-2xl bg-[#141414] border border-white/[0.06] flex flex-col items-center gap-4">
          <div className="w-full flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Daily Goal</h2>
            <span className="text-xs text-slate-500">{profile.dailyCalorieGoal.toLocaleString()} kcal</span>
          </div>
          <CalorieRing
            consumed={dailyNutrition.totalCalories}
            goal={profile.dailyCalorieGoal}
            burned={caloriesBurned}
            size={160}
          />
        </div>

        <div className="lg:col-span-2 p-5 lg:p-6 rounded-2xl bg-[#141414] border border-white/[0.06]">
          <div className="flex items-center justify-between mb-4 lg:mb-5">
            <h2 className="text-sm font-semibold text-white">Today&apos;s Macros</h2>
            <span className="text-xs text-slate-500">vs. targets</span>
          </div>
          <MacroBars
            proteinConsumed={dailyNutrition.totalProteinG}
            carbsConsumed={dailyNutrition.totalCarbsG}
            fatConsumed={dailyNutrition.totalFatG}
            proteinGoal={profile.dailyProteinGoalG}
            carbsGoal={profile.dailyCarbsGoalG}
            fatGoal={profile.dailyFatGoalG}
          />
          <div className="mt-5 pt-4 border-t border-white/[0.06] grid grid-cols-3 gap-3 text-center">
            {[
              { label: 'Protein', val: dailyNutrition.totalProteinG, goal: profile.dailyProteinGoalG, color: '#3B82F6' },
              { label: 'Carbs', val: dailyNutrition.totalCarbsG, goal: profile.dailyCarbsGoalG, color: '#F97316' },
              { label: 'Fat', val: dailyNutrition.totalFatG, goal: profile.dailyFatGoalG, color: '#A855F7' },
            ].map(({ label, val, goal, color }) => (
              <div key={label}>
                <p className="font-mono font-bold text-white text-base lg:text-lg">{val}<span className="text-slate-500 text-xs">g</span></p>
                <p className="text-xs mt-0.5" style={{ color }}>{label}</p>
                <p className="text-[10px] text-slate-600">{goal}g goal</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Meals + Workout — stacked on mobile, 3-col on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        {/* Meal log */}
        <div className="lg:col-span-2 rounded-2xl bg-[#141414] border border-white/[0.06] overflow-hidden">
          <div className="flex items-center justify-between px-4 lg:px-6 py-4 border-b border-white/[0.06]">
            <h2 className="text-sm font-semibold text-white">Today&apos;s Meals</h2>
            <Link href="/snap" className="flex items-center gap-1.5 text-xs text-primary font-medium">
              <Camera size={13} />
              Snap
            </Link>
          </div>
          {todayLogs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-500 text-sm">
              <Camera size={28} className="mb-3 opacity-30" />
              <p>Nothing logged yet</p>
              <Link href="/snap" className="mt-2 text-primary text-xs font-medium">Snap your first meal →</Link>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.04]">
              {todayLogs.flatMap((log) =>
                log.items.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 lg:gap-4 px-4 lg:px-6 py-3">
                    <div className="w-8 h-8 lg:w-9 lg:h-9 rounded-xl bg-[#1a1a1a] flex items-center justify-center text-base flex-shrink-0">
                      {log.mealType === 'breakfast' ? '🌅' : log.mealType === 'lunch' ? '☀️' : log.mealType === 'dinner' ? '🌙' : '🍎'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p className="text-sm font-medium text-white truncate">{item.foodName}</p>
                        <HalalBadge isHalal={item.isHalal} size="sm" />
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 capitalize">{item.portionLabel || `${item.quantityG}g`}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm font-mono font-semibold text-white">{item.calories} kcal</p>
                      <div className="hidden sm:flex gap-1.5 text-[10px] mt-0.5 justify-end">
                        <span className="text-blue-400">P{item.proteinG}g</span>
                        <span className="text-orange-400">C{item.carbsG}g</span>
                        <span className="text-purple-400">F{item.fatG}g</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Workout + Water */}
        <div className="lg:col-span-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
          {/* Workout */}
          <div className="rounded-2xl bg-[#141414] border border-white/[0.06] overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/[0.06]">
              <h2 className="text-sm font-semibold text-white">Workout</h2>
              <Link href="/workout" className="text-xs text-primary font-medium">+ Log</Link>
            </div>
            {todayWorkout ? (
              <div className="px-4 py-3.5">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-orange-400/10 flex items-center justify-center flex-shrink-0">
                    <Dumbbell size={16} className="text-orange-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">{todayWorkout.name}</p>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                      <Clock size={10} /> {todayWorkout.durationMin}m
                      <Flame size={10} className="text-orange-400" />
                      <span className="text-orange-400">{todayWorkout.caloriesBurned} kcal</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="px-4 py-5 text-center text-slate-500 text-sm">
                <Dumbbell size={22} className="mx-auto mb-1.5 opacity-30" />
                <p className="text-xs">No workout yet</p>
              </div>
            )}
          </div>

          {/* Water */}
          <div className="rounded-2xl bg-[#141414] border border-white/[0.06] p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Droplets size={15} className="text-blue-400" />
                <h2 className="text-sm font-semibold text-white">Water</h2>
              </div>
              <span className="text-xs font-mono text-slate-500">
                <span className="text-blue-400 font-bold">{waterGlasses}</span>/8
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {Array.from({ length: 8 }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setWaterGlasses(i < waterGlasses ? i : i + 1)}
                  className={`h-8 rounded-lg border transition-all ${
                    i < waterGlasses
                      ? 'bg-blue-500/20 border-blue-400/50'
                      : 'bg-white/[0.03] border-white/[0.06] hover:border-blue-400/30'
                  }`}
                >
                  <Droplets size={12} className={`mx-auto ${i < waterGlasses ? 'text-blue-400' : 'text-slate-600'}`} />
                </button>
              ))}
            </div>
            <div className="mt-2.5 h-1 rounded-full bg-white/[0.06] overflow-hidden">
              <div className="h-full rounded-full bg-blue-400 transition-all duration-500" style={{ width: `${(waterGlasses / 8) * 100}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Mobile snap CTA — hidden on desktop (sidebar is enough) */}
      <Link
        href="/snap"
        className="sm:hidden flex items-center justify-center gap-2 w-full py-4 rounded-2xl bg-primary text-black font-bold text-base shadow-lg shadow-primary/30"
      >
        <Camera size={20} />
        Snap a Meal
      </Link>
    </div>
  );
}
