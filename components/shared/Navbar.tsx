'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Camera, Search, TrendingUp, Dumbbell } from 'lucide-react';

const navItems = [
  { href: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { href: '/snap', label: 'Snap', icon: Camera },
  { href: '/search', label: 'Search', icon: Search },
  { href: '/workout', label: 'Workout', icon: Dumbbell },
  { href: '/reports', label: 'Reports', icon: TrendingUp },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <>
      {/* Top bar */}
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center text-black font-bold text-sm">C</div>
          <span className="font-display font-bold text-white text-lg">CalSnap</span>
        </div>
        <div className="w-8 h-8 rounded-full bg-surface-2 border border-border flex items-center justify-center text-sm font-semibold text-white">
          SK
        </div>
      </header>

      {/* Bottom tab bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-surface/95 backdrop-blur-md border-t border-border">
        <div className="flex items-center justify-around px-2 py-2">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            const isSnap = href === '/snap';
            return (
              <Link
                key={href}
                href={href}
                className={`flex flex-col items-center gap-0.5 min-w-[52px] ${
                  isSnap
                    ? 'relative -top-3'
                    : ''
                }`}
              >
                {isSnap ? (
                  <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center shadow-lg shadow-primary/40">
                    <Icon size={24} className="text-black" />
                  </div>
                ) : (
                  <>
                    <Icon
                      size={22}
                      className={active ? 'text-primary' : 'text-slate-400'}
                    />
                    <span className={`text-[10px] font-medium ${active ? 'text-primary' : 'text-slate-400'}`}>
                      {label}
                    </span>
                  </>
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
