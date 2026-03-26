import { type CSSProperties, type ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { SearchBar } from './SearchBar';
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/app/components/ui/sidebar';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <SidebarProvider
      className="min-h-screen bg-[#f5f7f5]"
      style={{ '--sidebar-width': '17.5rem' } as CSSProperties}
    >
      <Sidebar />
      <SidebarInset className="bg-[#f5f7f5]">
        <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-slate-200 bg-[#f5f7f5] px-4 py-4 md:px-8">
          <SidebarTrigger className="text-slate-700 hover:bg-slate-200/80 hover:text-slate-900" />
          <div className="ml-auto flex min-w-0 flex-1 items-center justify-end">
            <SearchBar />
          </div>
        </header>
        <div className="p-8">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
