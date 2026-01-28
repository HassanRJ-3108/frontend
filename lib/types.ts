/**
 * TypeScript type definitions for the application
 */

export interface Task {
  id: number;
  user_id: string;
  title: string;
  description: string | null;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface TaskCreate {
  title: string;
  description?: string;
}

export interface TaskUpdate {
  title?: string;
  description?: string;
}

export interface User {
  id: string;
  email: string;
  name?: string;
  emailVerified: boolean;
}

export interface Session {
  user: User;
  session: {
    id: string;
    expiresAt: string;
    token: string;
  };
}
