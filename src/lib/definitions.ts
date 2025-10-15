export type User = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'user' | 'admin';
};

export type Task = {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'done';
  userId: string;
  createdAt: string;
  updatedAt: string;
};

export type SessionPayload = {
  userId: string;
  role: 'user' | 'admin';
  expiresAt: string;
};
