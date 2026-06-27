'use client';
import { useEffect, useState } from 'react';

interface CalorieRingProps {
  consumed: number;
  goal: number;
  burned?: number;
  size?: number;
}

export function CalorieRing({ consumed, goal, burned = 0, size = 200 }: CalorieRingProps) {
  const [progress, setProgress] = useState(0);
  const net = consumed - burned;
  const percentage = Math.min((net / goal) * 100, 100);
  const remaining = Math.max(goal - net, 0);
  const isOver = net > goal;

  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  useEffect(() => {
    const timer = setTimeout(() => setProgress(percentage), 100);
    return () => clearTimeout(timer);
  }, [percentage]);

  const color = isOver ? '#EF4444' : '#22C55E';

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          {/* Background track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#1E293B"
            strokeWidth={strokeWidth}
          />
          {/* Progress arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.8s ease-out, stroke 0.3s' }}
          />
        </svg>

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono font-bold text-white" style={{ fontSize: size * 0.14 }}>
            {net.toLocaleString()}
          </span>
          <span className="text-slate-400" style={{ fontSize: size * 0.07 }}>
            of {goal.toLocaleString()} kcal
          </span>
          <div
            className="mt-1 px-2 py-0.5 rounded-full text-xs font-medium"
            style={{ backgroundColor: `${color}20`, color, fontSize: size * 0.065 }}
          >
            {isOver ? `+${(net - goal).toLocaleString()} over` : `${remaining.toLocaleString()} left`}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 text-xs text-slate-400">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-green-500" />
          <span>Eaten {consumed.toLocaleString()}</span>
        </div>
        {burned > 0 && (
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-orange-400" />
            <span>Burned {burned.toLocaleString()}</span>
          </div>
        )}
      </div>
    </div>
  );
}
