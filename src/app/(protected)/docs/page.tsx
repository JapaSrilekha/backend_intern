import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const ApiEndpoint = ({
  method,
  path,
  description,
  role,
  params,
  body,
  response,
}: {
  method: 'POST' | 'GET' | 'PUT' | 'DELETE';
  path: string;
  description: string;
  role: 'Public' | 'User' | 'Admin';
  params?: { name: string; type: string; desc: string }[];
  body?: React.ReactNode;
  response: React.ReactNode;
}) => {
  const getMethodColor = () => {
    switch (method) {
      case 'POST': return 'bg-green-600';
      case 'GET': return 'bg-blue-600';
      case 'PUT': return 'bg-yellow-600 text-black';
      case 'DELETE': return 'bg-red-600';
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-4">
          <span className={`rounded px-2 py-1 text-xs font-bold text-white ${getMethodColor()}`}>{method}</span>
          <code className="text-sm font-semibold">{path}</code>
          <Badge variant={role === 'Admin' ? 'destructive' : 'secondary'}>{role} Access</Badge>
        </div>
        <p className="pt-2 text-sm text-muted-foreground">{description}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        {params && (
          <div>
            <h4 className="font-semibold">Parameters</h4>
            <div className="mt-2 text-sm text-muted-foreground">
              {params.map(p => <div key={p.name}><strong>{p.name}</strong> ({p.type}): {p.desc}</div>)}
            </div>
          </div>
        )}
        {body && (
          <div>
            <h4 className="font-semibold">Request Body</h4>
            <pre className="mt-2 rounded-md bg-muted p-4 text-sm text-muted-foreground"><code>{body}</code></pre>
          </div>
        )}
        <div>
          <h4 className="font-semibold">Example Response (Success 200)</h4>
          <pre className="mt-2 rounded-md bg-muted p-4 text-sm text-muted-foreground"><code>{response}</code></pre>
        </div>
      </CardContent>
    </Card>
  );
};

export default function DocsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">API Documentation</h1>
        <p className="text-muted-foreground">
          This document outlines the available backend functionalities, presented as REST API endpoints for clarity.
          These are implemented as Next.js Server Actions.
        </p>
      </div>

      <div className="space-y-8">
        <section>
          <h2 className="text-xl font-semibold mb-4">Authentication</h2>
          <div className="space-y-4">
            <ApiEndpoint
              method="POST"
              path="/actions/login"
              description="Logs a user in and returns a session cookie."
              role="Public"
              body={JSON.stringify({ email: "user@example.com", password: "password123" }, null, 2)}
              response={JSON.stringify({ message: "Login successful" }, null, 2)}
            />
            <ApiEndpoint
              method="POST"
              path="/actions/register"
              description="Registers a new user with the 'user' role."
              role="Public"
              body={JSON.stringify({ name: "New User", email: "new@example.com", password: "password123" }, null, 2)}
              response={JSON.stringify({ message: "Registration successful" }, null, 2)}
            />
             <ApiEndpoint
              method="POST"
              path="/actions/logout"
              description="Logs the current user out by clearing the session cookie."
              role="User"
              response={JSON.stringify({ message: "Logout successful" }, null, 2)}
            />
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">Tasks</h2>
          <div className="space-y-4">
            <ApiEndpoint
              method="GET"
              path="/actions/getTasks"
              description="Retrieves a list of tasks. Regular users see their own tasks, while admins see all tasks."
              role="User"
              response={JSON.stringify([{ id: "1", title: "My Task", status: "todo", userId: "2" }], null, 2)}
            />
            <ApiEndpoint
              method="POST"
              path="/actions/createTask"
              description="Creates a new task for the authenticated user."
              role="User"
              body={JSON.stringify({ title: "New Task", description: "Details...", status: "todo" }, null, 2)}
              response={JSON.stringify({ message: "Task created successfully" }, null, 2)}
            />
            <ApiEndpoint
              method="PUT"
              path="/actions/updateTask"
              description="Updates an existing task. Users can only update their own tasks, admins can update any."
              role="User"
              body={JSON.stringify({ id: "1", title: "Updated Task Title", status: "done" }, null, 2)}
              response={JSON.stringify({ message: "Task updated successfully" }, null, 2)}
            />
            <ApiEndpoint
              method="DELETE"
              path="/actions/deleteTask"
              description="Deletes a task. Users can only delete their own tasks, admins can delete any."
              role="User"
              body={JSON.stringify({ id: "1" }, null, 2)}
              response={JSON.stringify({ message: "Task deleted successfully" }, null, 2)}
            />
          </div>
        </section>
        
        <section>
            <h2 className="text-xl font-semibold mb-4">Scalability Notes</h2>
            <Card>
                <CardContent className="pt-6 text-sm text-muted-foreground space-y-2">
                   <p><strong>Microservices:</strong> For larger applications, authentication and task management could be split into separate microservices to allow for independent scaling and development.</p>
                   <p><strong>Caching:</strong> A caching layer like Redis could be introduced to cache frequently accessed data, such as user profiles or task lists, reducing database load.</p>
                   <p><strong>Load Balancing:</strong> In a deployed environment, a load balancer would distribute incoming traffic across multiple instances of the application, ensuring high availability and performance.</p>
                   <p><strong>Database:</strong> The current mock database would be replaced with a scalable solution like PostgreSQL or MongoDB, potentially with read replicas to handle high read traffic.</p>
                </CardContent>
            </Card>
        </section>
      </div>
    </div>
  );
}
