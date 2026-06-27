import { Sidebar } from '@/components/shared/Sidebar';
import { BottomNav } from '@/components/shared/BottomNav';
import { MobileHeader } from '@/components/shared/MobileHeader';
import { DataProvider } from '@/components/shared/DataProvider';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <DataProvider>
      <div className="flex min-h-screen bg-[#0F0F0F]">
        <Sidebar />
        <MobileHeader />
        <main className="flex-1 lg:ml-60 min-h-screen overflow-y-auto pt-14 lg:pt-0 pb-20 lg:pb-0">
          {children}
        </main>
        <BottomNav />
      </div>
    </DataProvider>
  );
}
