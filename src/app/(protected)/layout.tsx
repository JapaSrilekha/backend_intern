import { redirect } from 'next/navigation';

import { getSession } from '@/lib/session';
import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
import SidebarNav from '@/components/layout/sidebar-nav';
import UserNav from '@/components/layout/user-nav';
import { users } from '@/lib/data';

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) {
    redirect('/');
  }

  const user = users.find(u => u.id === session.userId);
  if (!user) {
    // This could happen if user was deleted, but session still active
    redirect('/');
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarNav role={session.role} />
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-16 items-center justify-end border-b bg-background/80 px-4 backdrop-blur-sm sm:px-8">
          <UserNav user={user} />
        </header>
        <main className="flex-1 p-4 sm:px-8 sm:py-6">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
