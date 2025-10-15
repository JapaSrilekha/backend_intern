import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import CodegenClient from '@/components/codegen/codegen-client';

export default async function CodegenPage() {
  const session = await getSession();
  if (session?.role !== 'admin') {
    redirect('/dashboard');
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">AI Code Generation</h1>
        <p className="text-muted-foreground">
          Define an entity and let AI generate the Next.js code for you. (Admin only)
        </p>
      </div>
      <CodegenClient />
    </div>
  );
}
