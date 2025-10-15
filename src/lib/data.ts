// This is a mock database. In a real app, you would use a proper database.
import type { User, Task } from './definitions';

// Mock password hashing. In a real app, use bcrypt.
const hash = (password: string) => `${password}-hashed`;

export const users: User[] = [
  {
    id: '1',
    name: 'Admin User',
    email: 'admin@example.com',
    passwordHash: hash('password123'),
    role: 'admin',
  },
  {
    id: '2',
    name: 'Regular User',
    email: 'user@example.com',
    passwordHash: hash('password123'),
    role: 'user',
  },
];

export const tasks: Task[] = [
    {
        id: '1',
        title: 'Implement Backend Authentication',
        description: 'Set up JWT authentication and role-based access control for the application.',
        status: 'in_progress',
        userId: '1',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: '2',
        title: 'Design Database Schema',
        description: 'Create the database schema for users and tasks, including relationships and constraints.',
        status: 'done',
        userId: '1',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
        id: '3',
        title: 'Build Frontend UI',
        description: 'Develop a simple and interactive frontend using Next.js and shadcn/ui to interact with the backend APIs.',
        status: 'todo',
        userId: '2',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
     {
        id: '4',
        title: 'Write API Documentation',
        description: 'Generate comprehensive API documentation for all endpoints, including examples.',
        status: 'todo',
        userId: '1',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
];
