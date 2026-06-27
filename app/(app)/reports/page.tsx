'use client';
import { useState, useEffect } from 'react';
import { Loader2, TrendingUp, TrendingDown, Minus, Sparkles } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { caloriesFromActivity } from '@/lib/utils/calories';
import { WORKOUT_TYPES } from '@/lib/mock/data';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface WeekStats {
  avgCalories: number;
  avgProtein: number;
  avgCarbs: number;
  avgFat: number;
  daysLogged: number;
  totalWorkouts: number;
}

interface DayData {
  date: string;
  calories: number;
}

export default function ReportsPage() {
  const { profile } = useAppStore();
  const [summary, setSummary] = useState<string | null>(null);
  const [stats, setStats] = useState<WeekStats | null>(null);
  const [weekDays, setWeekDays] = useState<DayData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const goal = profile.dailyCalorieGoal;

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        // Build week data by fetching each day's logs
        const today = new Date();
        const dayPromises = Array.from({ length: 7 }, (_, i) => {
          const d = new Date(today);
          d.setDate(today.getDate() - (6 - i));
          const dateStr = d.toISOString().split('T')[0];
          return fetch(`/api/log?date=${dateStr}`)
            .then((r) => r.json())
            .then(({ data }) => ({
              date: dateStr,
              calories: Array.isArray(data)
                ? data.reduce((s: number, l: { total_calories?: number; totalCalories?: number }) =>
                    s + Number(l.total_calories ?? l.totalCalories ?? 0), 0)
                : 0,
            }))
            .catch(() => ({ date: dateStr, calories: 0 }));
        });

        const days = await Promise.all(dayPromises);
        setWeekDays(days);

        // Fetch AI report
        const reportRes = await fetch('/api/report');
        if (reportRes.ok) {
          const reportData = await reportRes.json();
          setSummary(reportData.summary);
          setStats(reportData.stats);
        }
      } catch (err) {
        setError('Failed to load report data');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const maxCal = Math.max(...weekDays.map((d) => d.calories), goal, 1);
  const avgCalories = stats?.avgCalories ?? 0;
  const diff = avgCalories - goal;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0F0F0F] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={28} className="text-primary animate-spin" />
          <p className="text-slate-400 text-sm">Loading your report...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0F0F0F] px-4 py-4 lg:px-8 lg:py-8">
      <div className="max-w-4xl space-y-5 lg:space-y-8">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Weekly Report</h1>
          <p className="text-slate-500 text-sm mt-1">Last 7 days</p>
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">{error}</div>
        )}

        {/* AI Summary */}
        <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
              <Sparkles size={14} className="text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold text-primary mb-1">AI Weekly Summary</p>
              {summary ? (
                <p className="text-sm text-slate-300">{summary}</p>
              ) : (
                <p className="text-sm text-slate-500">Log meals for 7+ days to unlock your AI nutrition summary.</p>
              )}
            </div>
          </div>
        </div>

        {/* Calorie chart */}
        <div className="p-4 rounded-2xl bg-[#141414] border border-white/[0.06]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-white">Daily Calories</h2>
            <div className="flex items-center gap-1 text-xs">
              {avgCalories === 0 ? (
                <span className="text-slate-500">No data yet</span>
              ) : diff > 50 ? (
                <><TrendingUp size={14} className="text-orange-400" /><span className="text-orange-400">+{diff} avg</span></>
              ) : diff < -50 ? (
                <><TrendingDown size={14} className="text-green-400" /><span className="text-green-400">{diff} avg</span></>
              ) : (
                <><Minus size={14} className="text-slate-400" /><span className="text-slate-400">On target</span></>
              )}
            </div>
          </div>

          {weekDays.every((d) => d.calories === 0) ? (
            <div className="flex items-center justify-center h-32 text-slate-500 text-sm">
              No meals logged this week yet
            </div>
          ) : (
            <div className="flex items-end gap-2 h-32">
              {weekDays.map((d, i) => {
                const height = (d.calories / maxCal) * 100;
                const dayName = DAYS[new Date(d.date + 'T12:00:00').getDay()];
                const isToday = d.date === new Date().toISOString().split('T')[0];
                const isOver = d.calories > goal;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1 group relative">
                    {d.calories > 0 && (
                      <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                        {d.calories.toLocaleString()} kcal
                      </div>
                    )}
                    <div className="flex-1 flex items-end w-full">
                      <div
                        className="w-full rounded-t-md transition-all"
                        style={{
                          height: d.calories > 0 ? `${Math.max(height, 4)}%` : '4%',
                          backgroundColor: d.calories === 0 ? '#1E293B' : isToday ? '#22C55E' : isOver ? '#F97316' : '#334155',
                        }}
                      />
                    </div>
                    <span className={`text-[10px] font-medium ${isToday ? 'text-primary' : 'text-slate-500'}`}>{dayName}</span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-2 flex items-center gap-2 text-xs">
            <div className="w-8 border-t border-dashed border-slate-600" />
            <span className="text-slate-500">Goal: {goal.toLocaleString()} kcal/day</span>
          </div>
        </div>

        {/* Macro averages */}
        {stats && (
          <div className="p-4 rounded-2xl bg-[#141414] border border-white/[0.06]">
            <h2 className="text-sm font-semibold text-white mb-4">Weekly Macro Averages</h2>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Protein', value: stats.avgProtein, goal: profile.dailyProteinGoalG, color: '#3B82F6' },
                { label: 'Carbs',   value: stats.avgCarbs,   goal: profile.dailyCarbsGoalG,   color: '#F97316' },
                { label: 'Fat',     value: stats.avgFat,     goal: profile.dailyFatGoalG,     color: '#A855F7' },
              ].map(({ label, value, goal: macroGoal, color }) => (
                <div key={label} className="flex flex-col items-center gap-2 p-3 rounded-xl bg-[#1a1a1a]">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-mono font-bold text-white"
                    style={{ background: `${color}22`, border: `2px solid ${color}44` }}>
                    {value}
                  </div>
                  <p className="text-xs text-slate-400 text-center">
                    <span style={{ color }}>{label}</span><br />{value}g / {macroGoal}g
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Days Logged',    value: stats ? `${stats.daysLogged}/7`   : '0/7',  unit: '' },
            { label: 'Workouts',       value: stats ? String(stats.totalWorkouts) : '0',   unit: 'this week' },
            { label: 'Avg Calories',   value: stats ? String(avgCalories)         : '—',   unit: 'kcal/day' },
            { label: 'Calorie Goal',   value: String(goal),                                unit: 'kcal/day' },
          ].map(({ label, value, unit }) => (
            <div key={label} className="p-4 rounded-2xl bg-[#141414] border border-white/[0.06]">
              <p className="text-xs text-slate-500 mb-1">{label}</p>
              <p className="font-mono font-bold text-white text-2xl">
                {value}<span className="text-slate-500 text-xs font-normal ml-1">{unit}</span>
              </p>
            </div>
          ))}
        </div>

        {/* Calorie burn guide */}
        <div className="p-4 rounded-2xl bg-[#141414] border border-white/[0.06]">
          <h3 className="text-sm font-semibold text-white mb-3">Calorie Burn Reference</h3>
          <p className="text-xs text-slate-500 mb-3">Estimates for {profile.weightKg}kg · 30 min session</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {WORKOUT_TYPES.slice(0, 6).map((type) => (
              <div key={type.name} className="flex items-center gap-2 p-2.5 rounded-xl bg-[#1a1a1a]">
                <span className="text-lg">{type.icon}</span>
                <div>
                  <p className="text-xs text-white">{type.name}</p>
                  <p className="text-xs text-orange-400 font-mono">
                    ~{caloriesFromActivity(type.name, 30, profile.weightKg)} kcal
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-center text-xs text-slate-600 pb-4">
          Data updates automatically when you log meals and workouts
        </p>
      </div>
    </div>
  );
}
