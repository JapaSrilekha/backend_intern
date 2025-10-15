'use server';

import { z } from 'zod';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';

import { users, tasks } from '@/lib/data';
import { createSession, deleteSession, getSession } from '@/lib/session';
import type { Task } from './definitions';

// Mock password hashing. In a real app, use bcrypt.
const hash = (password: string) => `${password}-hashed`;
const compare = (password: string, hash: string) => `${password}-hashed` === hash;

const LoginSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
});

const RegisterSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  email: z.string().email({ message: 'Please enter a valid email.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
});

export type AuthState = {
  errors?: {
    email?: string[];
    password?: string[];
    name?: string[];
    form?: string[];
  };
  message?: string | null;
};

export async function login(prevState: AuthState, formData: FormData) {
  const validatedFields = LoginSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Invalid fields. Failed to log in.',
    };
  }

  const { email, password } = validatedFields.data;

  const user = users.find((u) => u.email === email);

  if (!user || !compare(password, user.passwordHash)) {
    return { errors: { form: ['Invalid credentials.'] }, message: 'Invalid credentials.' };
  }

  await createSession(user.id, user.role);
  revalidatePath('/');
  redirect('/dashboard');
}

export async function register(prevState: AuthState, formData: FormData) {
  const validatedFields = RegisterSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Invalid fields. Failed to register.',
    };
  }

  const { name, email, password } = validatedFields.data;

  const existingUser = users.find((u) => u.email === email);
  if (existingUser) {
    return { errors: { form: ['Email already in use.'] }, message: 'Email already in use.' };
  }

  const newUser = {
    id: String(users.length + 1),
    name,
    email,
    passwordHash: hash(password),
    role: 'user' as const,
  };

  users.push(newUser);

  await createSession(newUser.id, newUser.role);
  revalidatePath('/');
  redirect('/dashboard');
}

export async function logout() {
  await deleteSession();
  redirect('/');
}


const TaskSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1, 'Title is required.'),
  description: z.string().optional(),
  status: z.enum(['todo', 'in_progress', 'done']),
});

export type TaskState = {
    errors?: {
        title?: string[];
        description?: string[];
        status?: string[];
        form?: string[];
    };
    message?: string | null;
};

export async function getTasks(): Promise<Task[]> {
    const session = await getSession();
    if (!session) return [];
    
    if (session.role === 'admin') {
        return tasks;
    }
    return tasks.filter(task => task.userId === session.userId);
}

export async function createTask(prevState: TaskState, formData: FormData) {
    const session = await getSession();
    if (!session) return { message: "Not authenticated", errors: {form: ['Not authenticated']}};

    const validatedFields = TaskSchema.safeParse(Object.fromEntries(formData.entries()));

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Invalid fields. Failed to create task.',
        };
    }
    const { title, description, status } = validatedFields.data;
    const newTask: Task = {
        id: String(Date.now()),
        title,
        description: description || '',
        status,
        userId: session.userId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };
    tasks.unshift(newTask);
    revalidatePath('/tasks');
    return { message: 'Task created successfully.', errors: {} };
}

export async function updateTask(prevState: TaskState, formData: FormData) {
    const session = await getSession();
    if (!session) return { message: "Not authenticated", errors: {form: ['Not authenticated']}};

    const validatedFields = TaskSchema.safeParse(Object.fromEntries(formData.entries()));

     if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Invalid fields. Failed to update task.',
        };
    }
    const { id, title, description, status } = validatedFields.data;
    if (!id) return { message: "Task ID missing.", errors: {form: ['Task ID missing.']}};

    const taskIndex = tasks.findIndex(t => t.id === id);
    if (taskIndex === -1) return { message: "Task not found.", errors: {form: ['Task not found.']}};

    const task = tasks[taskIndex];
    if (session.role !== 'admin' && task.userId !== session.userId) {
        return { message: "Not authorized.", errors: {form: ['You are not authorized to edit this task.']}};
    }
    
    tasks[taskIndex] = { ...task, title, description: description || '', status, updatedAt: new Date().toISOString() };
    revalidatePath('/tasks');
    return { message: 'Task updated successfully.', errors: {} };
}

export async function deleteTask(id: string) {
    const session = await getSession();
    if (!session) return { message: "Not authenticated" };

    const taskIndex = tasks.findIndex(t => t.id === id);
    if (taskIndex === -1) return { message: "Task not found." };
    
    const task = tasks[taskIndex];
    if (session.role !== 'admin' && task.userId !== session.userId) {
        return { message: "Not authorized." };
    }
    
    tasks.splice(taskIndex, 1);
    revalidatePath('/tasks');
    return { message: 'Task deleted successfully.' };
}
