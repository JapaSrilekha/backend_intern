'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useFormState, useFormStatus } from 'react-dom';
import { useEffect } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { createTask, updateTask } from '@/lib/actions';
import type { Task } from '@/lib/definitions';
import { useToast } from '../ui/use-toast';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '../ui/form';

const TaskSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1, 'Title is required.'),
  description: z.string().optional(),
  status: z.enum(['todo', 'in_progress', 'done']),
});
type TaskFormValues = z.infer<typeof TaskSchema>;

type TaskFormProps = {
  task: Task | null;
  onFormSuccess: (task: Task) => void;
};

export default function TaskForm({ task, onFormSuccess }: TaskFormProps) {
  const { toast } = useToast();
  const formAction = task ? updateTask : createTask;
  const [state, dispatch] = useFormState(formAction, undefined);

  const form = useForm<TaskFormValues>({
    resolver: zodResolver(TaskSchema),
    defaultValues: {
      id: task?.id || undefined,
      title: task?.title || '',
      description: task?.description || '',
      status: task?.status || 'todo',
    },
  });

  useEffect(() => {
    if (state?.message && !state.errors) {
      toast({ title: 'Success', description: state.message });
      const updatedTask = {
        ...form.getValues(),
        id: task?.id || String(Date.now()), // Mock ID
        userId: task?.userId || '', // not available on client
        createdAt: task?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      onFormSuccess(updatedTask as Task);
    } else if (state?.message) {
      toast({ variant: 'destructive', title: 'Error', description: state.message });
    }
  }, [state, form, onFormSuccess, task, toast]);

  return (
    <Form {...form}>
      <form action={dispatch} className="space-y-4">
        {task && <input type="hidden" name="id" value={task.id} />}
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input placeholder="E.g. Deploy to production" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>              
              <FormControl>
                <Textarea placeholder="Add more details about the task..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="status"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Status</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a status" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="todo">To Do</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="done">Done</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <SubmitButton text={task ? 'Save Changes' : 'Create Task'} />
      </form>
    </Form>
  );
}

function SubmitButton({ text }: { text: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? 'Saving...' : text}
    </Button>
  );
}
