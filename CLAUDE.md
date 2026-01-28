# Frontend Guidelines - Next.js

**Stack:** Next.js 16+ App Router + TypeScript + Tailwind CSS + Better Auth  
**Purpose:** User interface for TODO task management

---

## Project Structure

```
frontend/
├── app/
│   ├── layout.tsx          # Root layout with providers
│   ├── page.tsx            # Dashboard (main page)
│   ├── signin/page.tsx     # Sign in page
│   └── signup/page.tsx     # Sign up page
├── components/
│   ├── auth/               # Authentication components
│   │   ├── SignInForm.tsx
│   │   ├── SignUpForm.tsx
│   │   └── AuthGuard.tsx
│   ├── tasks/              # Task components
│   │   ├── TaskList.tsx
│   │   ├── TaskItem.tsx
│   │   ├── TaskForm.tsx
│   │   └── FilterBar.tsx
│   └── layout/
│       └── Header.tsx
├── lib/
│   ├── auth.ts            # Better Auth configuration
│   ├── api.ts             # API client with JWT
│   └── types.ts           # TypeScript types
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── .env.local
└── CLAUDE.md              # This file
```

---

## Core Conventions

### 1. **TypeScript Strict Mode**
```typescript
// tsconfig.json
{
  "compilerOptions": {
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true
  }
}
```

### 2. **Server Components by Default**
```tsx
// app/page.tsx (Server Component)
export default function Dashboard() {
  return <div>Dashboard</div>;
}

// Use 'use client' only when needed
'use client';

import { useState } from 'react';

export function TaskForm() {
  const [title, setTitle] = useState('');
  // ...
}
```

### 3. **API Calls Through lib/api.ts**
```tsx
import { api } from '@/lib/api';

// Don't do this:
// fetch(`http://localhost:8000/api/...`)

// Do this:
const tasks = await api.getTasks(userId);
```

### 4. **Tailwind CSS Classes (No Inline Styles)**
```tsx
// Don't do this:
<div style={{ padding: '16px' }}>

// Do this:
<div className="p-4">
```

---

## Better Auth Setup

### Configuration (lib/auth.ts)
```typescript
import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins/jwt";

export const auth = betterAuth({
  database: {
    provider: "postgresql",
    url: process.env.DATABASE_URL,
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  plugins: [
    jwt({
      issuer: "todo-app",
      expiresIn: "7d",
    }),
  ],
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
});
```

### API Routes (app/api/auth/[...all]/route.ts)
```typescript
import { auth } from "@/lib/auth";

export const { GET, POST } = auth.handler;
```

---

## API Client with JWT

### Setup (lib/api.ts)
```typescript
import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// Get JWT token from Better Auth
async function getAuthToken(): Promise<string | null> {
  // Implementation depends on Better Auth's session management
  // This is a placeholder - refer to Better Auth docs
  const session = await auth.api.getSession();
  return session?.session?.token || null;
}

// Axios instance
export const apiClient = axios.create({
  baseURL: API_BASE,
});

// Attach JWT to every request
apiClient.interceptors.request.use(async (config) => {
  const token = await getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      window.location.href = '/signin';
    }
    return Promise.reject(error);
  }
);

// API methods
export const api = {
  getTasks: async (userId: string, params?: { status?: string }) => {
    const { data } = await apiClient.get(`/api/${userId}/tasks`, { params });
    return data;
  },
  
  createTask: async (userId: string, task: { title: string; description?: string }) => {
    const { data } = await apiClient.post(`/api/${userId}/tasks`, task);
    return data;
  },
  
  updateTask: async (userId: string, taskId: number, updates: Partial<Task>) => {
    const { data } = await apiClient.put(`/api/${userId}/tasks/${taskId}`, updates);
    return data;
  },
  
  deleteTask: async (userId: string, taskId: number) => {
    await apiClient.delete(`/api/${userId}/tasks/${taskId}`);
  },
  
  toggleComplete: async (userId: string, taskId: number) => {
    const { data } = await apiClient.patch(`/api/${userId}/tasks/${taskId}/complete`);
    return data;
  },
};
```

---

## Component Patterns

### Client Component with State
```tsx
'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

interface TaskListProps {
  userId: string;
}

export function TaskList({ userId }: TaskListProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadTasks();
  }, [userId]);

  const loadTasks = async () => {
    try {
      setLoading(true);
      const data = await api.getTasks(userId);
      setTasks(data);
    } catch (err) {
      setError('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="text-red-500">{error}</div>;

  return (
    <div className="space-y-4">
      {tasks.map(task => (
        <TaskItem key={task.id} task={task} />
      ))}
    </div>
  );
}
```

### Form Validation
```tsx
'use client';

import { useState } from 'react';

export function TaskForm({ onSubmit }: { onSubmit: (data: TaskCreate) => Promise<void> }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!title || title.length < 1) {
      newErrors.title = 'Title is required';
    } else if (title.length > 200) {
      newErrors.title = 'Title must be 200 characters or less';
    }
    
    if (description && description.length > 1000) {
      newErrors.description = 'Description must be 1000 characters or less';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;
    
    try {
      setSubmitting(true);
      await onSubmit({ title, description });
      setTitle('');
      setDescription('');
    } catch (error) {
      setErrors({ form: 'Failed to create task' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Task title"
          className="w-full px-4 py-2 border rounded"
        />
        {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title}</p>}
      </div>
      
      <button
        type="submit"
        disabled={submitting}
        className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
      >
        {submitting ? 'Creating...' : 'Create Task'}
      </button>
    </form>
  );
}
```

---

## Styling Guidelines

### Tailwind Patterns
```tsx
// Card
<div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">

// Button Primary
<button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">

// Button Danger
<button className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600">

// Input
<input className="w-full px-4 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500" />

// Error Message
<p className="text-red-500 text-sm mt-1">Error message</p>

// Success Message
<p className="text-green-500 text-sm mt-1">Success message</p>
```

### Responsive Design
```tsx
// Mobile first, then tablet/desktop
<div className="
  grid grid-cols-1          /* mobile: single column */
  md:grid-cols-2            /* tablet: 2 columns */
  lg:grid-cols-3            /* desktop: 3 columns */
  gap-4
">
```

---

##Environment Variables

### Required Variables (.env.local)
```env
# Better Auth
BETTER_AUTH_SECRET=your-super-secret-key-min-32-chars
BETTER_AUTH_URL=http://localhost:3000

# Database
DATABASE_URL=postgresql://user:password@host.neon.tech/db?sslmode=require

# Backend API
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Public vs Private
- `NEXT_PUBLIC_*` - Exposed to browser (safe for client components)
- No prefix - Server-only (never sent to browser)

---

## Code Quality

### ESLint & Prettier
```bash
# Lint code
npm run lint

# Format code (if Prettier configured)
npm run format
```

### Type Checking
```bash
# Check types
npm run type-check
```

---

## Testing Locally

### Run Development Server
```bash
cd frontend
npm install
npm run dev
```

### Visit Pages
- Dashboard: http://localhost:3000
- Sign In: http://localhost:3000/signin
- Sign Up: http://localhost:3000/signup

---

## Security Checklist

- [ ] TypeScript strict mode enabled
- [ ] JWT token attached to all API requests
- [ ] Redirect to signin if unauthenticated
- [ ] Passwords never logged or exposed
- [ ] Environment secrets in `.env.local` (not committed)
- [ ] XSS prevention (React auto-escapes)
- [ ] CSRF protection (Better Auth handles this)

---

## File References

**Specifications:**
- UI Components: `@specs/ui/components.md`
- UI Pages: `@specs/ui/pages.md`
- Authentication: `@specs/features/authentication.md`

**Architecture Decisions:**
- ADR-0001: JWT Authentication
- ADR-0003: Monorepo Structure

**Project Governance:**
- Constitution: `@memory/constitution.md`
- Root Context: `@/CLAUDE.md`

---

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install next@latest react react-dom typescript better-auth axios tailwindcss
   ```

2. **Create .env.local:**
   ```env
   BETTER_AUTH_SECRET=your_secret
   BETTER_AUTH_URL=http://localhost:3000
   DATABASE_URL=your_neon_url
   NEXT_PUBLIC_API_URL=http://localhost:8000
   ```

3. **Run dev server:**
   ```bash
   npm run dev
   ```

4. **Verify:**
   - Visit http://localhost:3000
   - Should see dashboard (or redirect to signin)

---

**Last Updated:** 2026-01-09  
**Status:** Ready for implementation
