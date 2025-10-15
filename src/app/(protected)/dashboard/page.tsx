import { getSession } from '@/lib/session';
import { users, tasks } from '@/lib/data';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ListTodo, Users, CheckCircle } from 'lucide-react';

export default async function DashboardPage() {
    const session = await getSession();
    const user = users.find(u => u.id === session?.userId);

    const userTasks = tasks.filter(t => t.userId === session?.userId);
    const completedTasks = userTasks.filter(t => t.status === 'done').length;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">Welcome back, {user?.name.split(' ')[0]}!</h1>
                <p className="text-muted-foreground">Here&apos;s a quick overview of your workspace.</p>
            </div>
            
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
                        <ListTodo className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{userTasks.length}</div>
                        <p className="text-xs text-muted-foreground">Across all your projects</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Completed Tasks</CardTitle>
                        <CheckCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{completedTasks}</div>
                         <p className="text-xs text-muted-foreground">
                            {userTasks.length > 0 ? `${Math.round((completedTasks / userTasks.length) * 100)}% completion` : 'No tasks yet'}
                        </p>
                    </CardContent>
                </Card>
                {session?.role === 'admin' && (
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{users.length}</div>
                            <p className="text-xs text-muted-foreground">Registered on the platform</p>
                        </CardContent>
                    </Card>
                )}
            </div>
            <div className="space-y-4">
                <h2 className="text-xl font-semibold">Your Recent Tasks</h2>
                <div className="grid gap-4">
                    {userTasks.slice(0, 3).map(task => (
                        <Card key={task.id}>
                            <CardContent className="p-4 flex items-center justify-between">
                                <div>
                                    <p className="font-medium">{task.title}</p>
                                    <p className="text-sm text-muted-foreground">{task.description}</p>
                                </div>
                                <div className="text-sm text-muted-foreground capitalize">
                                    {task.status.replace('_', ' ')}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                     {userTasks.length === 0 && (
                        <p className="text-sm text-muted-foreground">You don&apos;t have any tasks yet. Create one on the Tasks page!</p>
                     )}
                </div>
            </div>
        </div>
    )
}
