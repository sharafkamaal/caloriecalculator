'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Camera } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/snap': 'Log Meal',
  '/search': 'Food Search',
  '/workout': 'Workout',
  '/reports': 'Reports',
};

export function MobileHeader() {
  const pathname = usePathname();
  const { profile } = useAppStore();
  const title = PAGE_TITLES[pathname] ?? 'CalSnap';
  const initials = profile.fullName.split(' ').map((n: string) => n[0]).join('').slice(0, 2);

  return (
    <header className="lg:hidden fixed top-0 inset-x-0 z-50 flex items-center justify-between px-4 py-3 bg-[#0A0A0A]/95 backdrop-blur-md border-b border-white/[0.06]">
      <Link href="/dashboard" className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
          <Camera size={14} className="text-black" />
        </div>
        <span className="font-display font-bold text-white text-base tracking-tight">
          Cal<span className="text-primary">Snap</span>
        </span>
      </Link>

      <span className="text-white font-semibold text-sm absolute left-1/2 -translate-x-1/2">
        {title}
      </span>

      <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-xs font-bold text-primary">
        {initials}
      </div>
    </header>
  );
}
