import AuthForm from '@/components/auth/auth-form';
import { Leaf } from 'lucide-react';

export default function HomePage() {
  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
            <div className="flex items-center gap-2 mb-2">
                 <Leaf className="h-8 w-8 text-primary" />
                <h1 className="text-3xl font-bold">API Fortress</h1>
            </div>
          <p className="text-muted-foreground">Secure. Scalable. Simple.</p>
        </div>
        <AuthForm />
      </div>
    </main>
  );
}
