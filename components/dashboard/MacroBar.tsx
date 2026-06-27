'use client';
import { useEffect, useState } from 'react';

interface MacroBarProps {
  label: string;
  consumed: number;
  goal: number;
  color: string;
  unit?: string;
}

function SingleMacroBar({ label, consumed, goal, color, unit = 'g' }: MacroBarProps) {
  const [width, setWidth] = useState(0);
  const percentage = Math.min((consumed / goal) * 100, 100);
  const isOver = consumed > goal;

  useEffect(() => {
    const t = setTimeout(() => setWidth(percentage), 150);
    return () => clearTimeout(t);
  }, [percentage]);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-white">{label}</span>
        <span className="font-mono text-slate-400">
          <span style={{ color }}>{consumed}{unit}</span>
          <span className="text-slate-600"> / {goal}{unit}</span>
        </span>
      </div>
      <div className="h-2 rounded-full bg-slate-700 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{ width: `${width}%`, backgroundColor: isOver ? '#EF4444' : color }}
        />
      </div>
    </div>
  );
}

interface MacroBarsProps {
  proteinConsumed: number;
  carbsConsumed: number;
  fatConsumed: number;
  proteinGoal: number;
  carbsGoal: number;
  fatGoal: number;
}

export function MacroBars({
  proteinConsumed, carbsConsumed, fatConsumed,
  proteinGoal, carbsGoal, fatGoal,
}: MacroBarsProps) {
  return (
    <div className="space-y-4">
      <SingleMacroBar label="Protein" consumed={proteinConsumed} goal={proteinGoal} color="#3B82F6" />
      <SingleMacroBar label="Carbs" consumed={carbsConsumed} goal={carbsGoal} color="#F97316" />
      <SingleMacroBar label="Fat" consumed={fatConsumed} goal={fatGoal} color="#A855F7" />
    </div>
  );
}
