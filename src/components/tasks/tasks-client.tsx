'use client';

import { useState } from 'react';
import type { Task, User, SessionPayload } from '@/lib/definitions';
import { Button } from '@/components/ui/button';
import { PlusCircle, Edit, Trash2 } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import TaskForm from './task-form';
import { deleteTask } from '@/lib/actions';
import { useToast } from '../ui/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../ui/alert-dialog';

type TasksClientProps = {
  initialTasks: Task[];
  allUsers: User[];
  session: SessionPayload | null;
};

export default function TasksClient({ initialTasks, allUsers, session }: TasksClientProps) {
  const [tasks, setTasks] = useState(initialTasks);
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const { toast } = useToast();

  const handleAddTask = () => {
    setEditingTask(null);
    setDialogOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    const result = await deleteTask(id);
    if (result.message === 'Task deleted successfully.') {
        setTasks(prev => prev.filter(t => t.id !== id));
        toast({ title: "Success", description: result.message });
    } else {
        toast({ variant: "destructive", title: "Error", description: result.message });
    }
  };

  const onFormSuccess = (updatedTask: Task) => {
    if (editingTask) {
      setTasks(tasks.map(t => t.id === updatedTask.id ? updatedTask : t));
    } else {
      setTasks([updatedTask, ...tasks]);
    }
    setDialogOpen(false);
  };

  const getStatusVariant = (status: Task['status']) => {
    switch(status) {
        case 'todo': return 'outline';
        case 'in_progress': return 'secondary';
        case 'done': return 'default';
        default: return 'outline';
    }
  }

  const getUserName = (userId: string) => {
    return allUsers.find(u => u.id === userId)?.name || 'Unknown';
  }

  return (
    <>
      <div className="flex justify-end">
        <Button onClick={handleAddTask}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Task
        </Button>
      </div>
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead className="hidden md:table-cell">Status</TableHead>
              {session?.role === 'admin' && <TableHead className="hidden lg:table-cell">Assigned To</TableHead>}
              <TableHead className="hidden lg:table-cell">Created At</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tasks.length > 0 ? tasks.map((task) => (
              <TableRow key={task.id}>
                <TableCell className="font-medium">
                    {task.title}
                    <p className="text-muted-foreground text-sm font-normal block md:hidden">
                        {task.status.replace(/_/g, ' ')}
                    </p>
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  <Badge variant={getStatusVariant(task.status)}>
                    {task.status.replace(/_/g, ' ')}
                  </Badge>
                </TableCell>
                {session?.role === 'admin' && <TableCell className="hidden lg:table-cell">{getUserName(task.userId)}</TableCell>}
                <TableCell className="hidden lg:table-cell">
                  {new Date(task.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell className="text-right space-x-2">
                  <Button variant="ghost" size="icon" onClick={() => handleEditTask(task)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete the task.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(task.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </TableCell>
              </TableRow>
            )) : (
                <TableRow>
                    <TableCell colSpan={session?.role === 'admin' ? 5 : 4} className="h-24 text-center">
                        No tasks found.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingTask ? 'Edit Task' : 'Create Task'}</DialogTitle>
          </DialogHeader>
          <TaskForm task={editingTask} onFormSuccess={onFormSuccess} />
        </DialogContent>
      </Dialog>
    </>
  );
}
