import { getTasks } from '@/lib/actions';
import TasksClient from '@/components/tasks/tasks-client';
import { getSession } from '@/lib/session';
import { users } from '@/lib/data';

export default async function TasksPage() {
  const initialTasks = await getTasks();
  const session = await getSession();
  const allUsers = session?.role === 'admin' ? users : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Task Management</h1>
        <p className="text-muted-foreground">Create, view, update, and delete your tasks.</p>
      </div>
      <TasksClient initialTasks={initialTasks} allUsers={allUsers} session={session} />
    </div>
  );
}
