'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Camera, Search, Dumbbell, TrendingUp } from 'lucide-react';

const navItems = [
  { href: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { href: '/search', label: 'Search', icon: Search },
  { href: '/snap', label: 'Snap', icon: Camera, primary: true },
  { href: '/workout', label: 'Workout', icon: Dumbbell },
  { href: '/reports', label: 'Reports', icon: TrendingUp },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-[#0A0A0A]/95 backdrop-blur-md border-t border-white/[0.06]">
      <div className="flex items-center justify-around px-2 py-2 safe-area-bottom">
        {navItems.map(({ href, label, icon: Icon, primary }) => {
          const active = pathname === href;
          if (primary) {
            return (
              <Link key={href} href={href} className="flex flex-col items-center -mt-5">
                <div className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-colors ${
                  active ? 'bg-primary-dark shadow-primary/50' : 'bg-primary shadow-primary/30'
                }`}>
                  <Icon size={22} className="text-black" />
                </div>
                <span className="text-[10px] font-medium text-primary mt-0.5">{label}</span>
              </Link>
            );
          }
          return (
            <Link key={href} href={href} className="flex flex-col items-center gap-0.5 min-w-[48px] py-1">
              <Icon size={21} className={active ? 'text-primary' : 'text-slate-500'} />
              <span className={`text-[10px] font-medium ${active ? 'text-primary' : 'text-slate-500'}`}>
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
