'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Camera,
  Search,
  Dumbbell,
  TrendingUp,
  History,
  Settings,
  ChevronDown,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/snap', label: 'Snap Meal', icon: Camera },
  { href: '/search', label: 'Food Search', icon: Search },
  { href: '/workout', label: 'Workout', icon: Dumbbell },
  { href: '/reports', label: 'Reports', icon: TrendingUp },
];

export function Sidebar() {
  const pathname = usePathname();
  const { profile } = useAppStore();

  return (
    <aside className="hidden lg:flex fixed inset-y-0 left-0 z-40 flex-col w-60 bg-[#0A0A0A] border-r border-white/[0.06]">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-white/[0.06]">
        <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center">
          <Camera size={16} className="text-black" />
        </div>
        <span className="font-display font-bold text-white text-lg tracking-tight">
          Cal<span className="text-primary">Snap</span>
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                active
                  ? 'bg-white/[0.08] text-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <Icon
                size={18}
                className={active ? 'text-primary' : 'text-current'}
              />
              {label}
              {active && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom: user */}
      <div className="px-3 pb-4 pt-3 border-t border-white/[0.06]">
        <button className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl hover:bg-white/[0.04] transition-colors text-left">
          <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-xs font-bold text-primary flex-shrink-0">
            {profile.fullName.split(' ').map(n => n[0]).join('')}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{profile.fullName}</p>
            <p className="text-xs text-slate-500 truncate capitalize">{profile.goal} weight · {profile.activityLevel}</p>
          </div>
          <ChevronDown size={14} className="text-slate-500 flex-shrink-0" />
        </button>
      </div>
    </aside>
  );
}
