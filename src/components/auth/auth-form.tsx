'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { login, register } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { AlertCircle, LogIn } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

const LoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});
type LoginValues = z.infer<typeof LoginSchema>;

const RegisterSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});
type RegisterValues = z.infer<typeof RegisterSchema>;

export default function AuthForm() {
  const { toast } = useToast();
  const router = useRouter();

  const [loginState, loginAction] = useFormState(login, undefined);
  const [registerState, registerAction] = useFormState(register, undefined);
  
  const { pending } = useFormStatus();

  const loginForm = useForm<LoginValues>({
    resolver: zodResolver(LoginSchema),
    defaultValues: { email: '', password: '' },
  });

  const registerForm = useForm<RegisterValues>({
    resolver: zodResolver(RegisterSchema),
    defaultValues: { name: '', email: '', password: '' },
  });

  useEffect(() => {
    if (loginState?.errors?.form) {
      toast({ variant: 'destructive', title: 'Login Failed', description: loginState.errors.form.join(', ') });
    }
  }, [loginState, toast]);

  useEffect(() => {
    if (registerState?.errors?.form) {
      toast({ variant: 'destructive', title: 'Registration Failed', description: registerState.errors.form.join(', ') });
    } else if (registerState?.message) {
        // This case will be handled by redirection
    }
  }, [registerState, toast, router]);
  
  return (
    <Tabs defaultValue="login" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="login">Login</TabsTrigger>
        <TabsTrigger value="register">Register</TabsTrigger>
      </TabsList>
      <TabsContent value="login">
        <Card>
          <CardHeader>
            <CardTitle>Login</CardTitle>
            <CardDescription>Enter your credentials to access your account.</CardDescription>
          </CardHeader>
          <CardContent>
            <form action={loginAction} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email-login">Email</Label>
                <Input id="email-login" name="email" type="email" placeholder="m@example.com" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password-login">Password</Label>
                <Input id="password-login" name="password" type="password" required />
              </div>
              {loginState?.errors?.form && (
                 <Alert variant="destructive">
                   <AlertCircle className="h-4 w-4" />
                   <AlertTitle>Error</AlertTitle>
                   <AlertDescription>
                    {loginState.errors.form.join(', ')}
                   </AlertDescription>
                 </Alert>
              )}
              <SubmitButton text="Login" />
            </form>
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="register">
        <Card>
          <CardHeader>
            <CardTitle>Register</CardTitle>
            <CardDescription>Create an account to get started.</CardDescription>
          </CardHeader>
          <CardContent>
            <form action={registerAction} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name-register">Name</Label>
                <Input id="name-register" name="name" placeholder="John Doe" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email-register">Email</Label>
                <Input id="email-register" name="email" type="email" placeholder="m@example.com" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password-register">Password</Label>
                <Input id="password-register" name="password" type="password" required />
              </div>
               {registerState?.errors?.form && (
                 <Alert variant="destructive">
                   <AlertCircle className="h-4 w-4" />
                   <AlertTitle>Error</AlertTitle>
                   <AlertDescription>
                    {registerState.errors.form.join(', ')}
                   </AlertDescription>
                 </Alert>
              )}
              <SubmitButton text="Create Account" />
            </form>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}

function SubmitButton({ text }: { text: string }) {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? 'Processing...' : text}
      {!pending && <LogIn className="ml-2 h-4 w-4" />}
    </Button>
  );
}
