---
project: ConnectoBPC
type: Frontend Architecture Guide
version: 1.1
last_updated: 2026-01-18
audience: AI Agents & Developers
---

# Frontend Architecture Guide

> **For AI Agents**: For quick lookups, use [ai-quick-reference.md](./ai-quick-reference.md) to save tokens. This document provides comprehensive architectural guidelines.

## 📑 Table of Contents

- [AI Agent Guidelines](#-ai-agent-guidelines)
- [Core Principles](#core-principles)
- [Responsive Design Philosophy](#responsive-design-philosophy)
- [Next.js App Router Architecture](#nextjs-app-router-architecture)
- [React Query Architecture](#react-query-architecture)
- [Code Style](#code-style)
- [Component Best Practices](#component-best-practices)
- [Responsive Design Patterns](#responsive-design-patterns)
- [Performance Best Practices](#performance-best-practices)
- [Type Safety](#type-safety)
- [Testing](#testing)
- [State Management](#state-management)
- [Accessibility](#accessibility)

## 🤖 AI Agent Guidelines

### Priority Levels

- **[MANDATORY]** - Must always follow, no exceptions
- **[RECOMMENDED]** - Follow unless there's a strong reason not to
- **[OPTIONAL]** - Nice to have, use judgment

### Critical Rules for AI Agents

1. **[MANDATORY]** Pages use `export default`, components use `export const`
2. **[MANDATORY]** NEVER call `useQuery`/`useMutation` directly in components
3. **[MANDATORY]** Create query functions in `app/queries/{feature}/`
4. **[MANDATORY]** All queries fetch from `/api/*` routes (NOT server actions)
5. **[MANDATORY]** Use Server Components by default
6. **[MANDATORY]** Client Components only when needed (interactivity, state, effects)
7. **[MANDATORY]** Mobile-first responsive design
8. **[MANDATORY]** Use `const`, avoid `let`
9. **[MANDATORY]** Use early returns, avoid `else` blocks
10. **[MANDATORY]** NEVER use `any` type
11. **[MANDATORY]** Every change requires a test in `__tests__/` directory
12. **[MANDATORY]** Imports must always be at the top of the file
13. **[MANDATORY]** Await `params` and `searchParams` in Next.js Pages/Layouts/Routes
14. **[RECOMMENDED]** Use React 19 features (`use` hook, refs as props) where appropriate

### Component Decision Tree

```mermaid
graph TD
    A[Creating Component] --> B{Is it a page route?}
    B -->|Yes| C[Use export default]
    B -->|No| D[Use export const]
    D --> E{Needs interactivity/state?}
    E -->|Yes| F['use client' directive]
    E -->|No| G[Server Component - default]
```

### Query Architecture Flow

```mermaid
graph LR
    A[Component] --> B[Query Function]
    B --> C[useQuery/useMutation]
    C --> D[fetch API]
    D --> E[/api/* route]
    E --> F[Backend Action/Repo]

    style A fill:#e1f5ff
    style B fill:#fff4e1
    style C fill:#ffe1e1
    style D fill:#e1ffe1
    style E fill:#f0e1ff
```

## Core Principles

### Clean Code & Simplicity

- Prioritize **resilience**, **performance**, and **simplicity** in all implementations
- Follow clean code practices
- Keep implementations straightforward and maintainable

## Responsive Design Philosophy

### Mobile First, Desktop Ready

**Mobile First Approach:**

- Design and implement for mobile screens first
- Progressive enhancement for larger screens
- Touch-friendly interfaces by default

**Desktop Usability:**

- Always ensure desktop users have excellent usability
- Utilize larger screen real estate effectively
- Optimize for mouse/keyboard interactions
- Don't sacrifice desktop experience for mobile

### Example

```typescript
// ✅ GOOD - Mobile first with desktop optimization
<div className="
  flex flex-col gap-4           /* Mobile: vertical stack */
  md:flex-row md:gap-6          /* Desktop: horizontal layout */
  p-4 md:p-8                    /* Responsive spacing */
">
  <Sidebar className="
    w-full md:w-64              /* Full width mobile, fixed desktop */
    md:sticky md:top-4          /* Sticky on desktop */
  " />
  <MainContent className="flex-1" />
</div>
```

## Next.js App Router Architecture

### Server Components (Default)

Use Server Components by default for:

- Static content
- Data fetching at build/request time
- SEO-important pages
- Reducing JavaScript bundle size

```typescript
// app/users/[id]/page.tsx
// ✅ GOOD - Pages use export default
const UserPage = async ({ params }: { params: Promise<{ id: string }> }) => {
  // Await params in Next.js 15+
  const { id } = await params;

  // Fetch directly in component
  const user = await fetchUser(id);

  return (
    <div>
      <UserHeader user={user} />
      <UserPosts userId={id} />
    </div>
  );
};

export default UserPage;
```

### Client Components

Use Client Components only when needed for:

- Interactivity (onClick, onChange, etc.)
- State management (useState, useReducer)
- Effects (useEffect)
- Browser APIs (window, localStorage)
- React Query hooks

```typescript
// components/UserPosts.tsx
// ✅ GOOD - Components use export const (not export default)
'use client';

import { getAllUserPostsQuery } from '@/app/queries/posts/posts.queries';

export const UserPosts = ({ userId }: { userId: string }) => {
  const { data: posts } = getAllUserPostsQuery(userId);

  return <PostsList posts={posts} />;
};
```

## React Query Architecture

### NEVER Use Hooks Directly in Components

**Important:** React Query hooks (useQuery, useMutation) should NEVER be called directly in components.

Instead, create query/mutation functions in `app/queries/{featureName}/` that return the hooks configured properly.

### Query Organization

```
app/
├── queries/
│   ├── users/
│   │   └── users.queries.ts
│   ├── posts/
│   │   └── posts.queries.ts
│   └── comments/
│       └── comments.queries.ts
```

### Query Pattern

All queries fetch from API routes (`/api/...`).

```typescript
// app/queries/users/users.queries.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// Query Keys
const userKeys = {
  all: ["users"] as const,
  lists: () => [...userKeys.all, "list"] as const,
  list: (filters?: string) => [...userKeys.lists(), filters] as const,
  details: () => [...userKeys.all, "detail"] as const,
  detail: (id: string) => [...userKeys.details(), id] as const,
};

// API Fetch Functions
const fetchUsers = async (filters?: string) => {
  const url = filters ? `/api/users?filters=${filters}` : "/api/users";
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Failed to fetch users");
  }

  return response.json();
};

const fetchUser = async (userId: string) => {
  const response = await fetch(`/api/users/${userId}`);

  if (!response.ok) {
    throw new Error("Failed to fetch user");
  }

  return response.json();
};

const createUser = async (data: CreateUserData) => {
  const response = await fetch("/api/users", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error("Failed to create user");
  }

  return response.json();
};

const updateUser = async (userId: string, data: UpdateUserData) => {
  const response = await fetch(`/api/users/${userId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error("Failed to update user");
  }

  return response.json();
};

const deleteUser = async (userId: string) => {
  const response = await fetch(`/api/users/${userId}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Failed to delete user");
  }

  return response.json();
};

// ✅ GOOD - Export query functions
export const getAllUsersQuery = (filters?: string) => {
  return useQuery({
    queryKey: userKeys.list(filters),
    queryFn: () => fetchUsers(filters),
  });
};

export const getUserQuery = (userId: string) => {
  return useQuery({
    queryKey: userKeys.detail(userId),
    queryFn: () => fetchUser(userId),
    enabled: !!userId,
  });
};

// ✅ GOOD - Export mutation functions
export const createUserMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
  });
};

export const updateUserMutation = (userId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateUserData) => updateUser(userId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.detail(userId) });
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
  });
};

export const deleteUserMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
  });
};
```

### Usage in Components

```typescript
// components/UserProfile.tsx
'use client';

import { getUserQuery, updateUserMutation } from '@/app/queries/users/users.queries';

// ✅ GOOD - Use exported query functions
export const UserProfile = ({ userId }: { userId: string }) => {
  const { data: user, isLoading, error } = getUserQuery(userId);
  const updateMutation = updateUserMutation(userId);

  const handleUpdate = (data: UpdateUserData) => {
    updateMutation.mutate(data);
  };

  if (isLoading) return <Spinner />;
  if (error) return <Error message={error.message} />;

  return (
    <div>
      <h1>{user.name}</h1>
      <UpdateForm onSubmit={handleUpdate} />
    </div>
  );
};

// ❌ BAD - Never use hooks directly
export const UserProfile = ({ userId }: { userId: string }) => {
  const { data: user } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => fetch(`/api/users/${userId}`).then(r => r.json()),
  });
  // ...
};
```

### Complex Query Example

```typescript
// app/queries/posts/posts.queries.ts
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

const postKeys = {
  all: ["posts"] as const,
  lists: () => [...postKeys.all, "list"] as const,
  list: (filters?: PostFilters) => [...postKeys.lists(), filters] as const,
  infinite: (filters?: PostFilters) =>
    [...postKeys.lists(), "infinite", filters] as const,
  details: () => [...postKeys.all, "detail"] as const,
  detail: (id: string) => [...postKeys.details(), id] as const,
};

// API Functions
const fetchPosts = async (page = 0, filters?: PostFilters) => {
  const params = new URLSearchParams({
    page: page.toString(),
    ...(filters && { filters: JSON.stringify(filters) }),
  });

  const response = await fetch(`/api/posts?${params}`);

  if (!response.ok) {
    throw new Error("Failed to fetch posts");
  }

  return response.json();
};

const createPost = async (data: CreatePostData) => {
  const response = await fetch("/api/posts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error("Failed to create post");
  }

  return response.json();
};

// Infinite scroll query
export const getInfinitePostsQuery = (filters?: PostFilters) => {
  return useInfiniteQuery({
    queryKey: postKeys.infinite(filters),
    queryFn: ({ pageParam = 0 }) => fetchPosts(pageParam, filters),
    getNextPageParam: (lastPage, pages) => {
      if (lastPage.hasMore) {
        return pages.length;
      }
      return undefined;
    },
  });
};

// Query with dependencies
export const getUserPostsQuery = (userId: string, enabled = true) => {
  return useQuery({
    queryKey: postKeys.list({ userId }),
    queryFn: () => fetch(`/api/posts?userId=${userId}`).then((r) => r.json()),
    enabled: enabled && !!userId,
  });
};

// Optimistic update mutation
export const createPostMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createPost,
    onMutate: async (newPost) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: postKeys.lists() });

      // Snapshot previous value
      const previousPosts = queryClient.getQueryData(postKeys.lists());

      // Optimistically update
      queryClient.setQueryData(postKeys.lists(), (old: any) => {
        return [...(old || []), { ...newPost, id: "temp-id" }];
      });

      return { previousPosts };
    },
    onError: (err, newPost, context) => {
      // Rollback on error
      queryClient.setQueryData(postKeys.lists(), context?.previousPosts);
    },
    onSettled: () => {
      // Refetch after error or success
      queryClient.invalidateQueries({ queryKey: postKeys.lists() });
    },
  });
};
```

## Code Style

### Imports

- **Imports must always be at the top of the file.**

### Exports: Use `export const`, NOT `export function`

**Exception:** Only pages (route files in `app/`) should use `export default`

```typescript
// ✅ GOOD - Pages use export default
// app/users/page.tsx
const UsersPage = () => {
  return <div>Users</div>;
};

export default UsersPage;

// ✅ GOOD - Components use export const
// components/UserCard.tsx
export const UserCard = ({ user }: { user: User }) => {
  return <div>{user.name}</div>;
};

// ✅ GOOD - Utility functions use export const
export const formatUserName = (user: User) => {
  return `${user.firstName} ${user.lastName}`;
};

// ❌ BAD - Using export function
export function UserCard({ user }: { user: User }) {
  return <div>{user.name}</div>;
}

// ❌ BAD - Components using export default
export default function UserCard({ user }: { user: User }) {
  return <div>{user.name}</div>;
}
```

### Variables: Use `const`, Avoid `let`

```typescript
// ✅ GOOD
const handleClick = () => {
  const user = getUser();
  const formattedName = formatName(user.name);
};

// ❌ BAD
let handleClick = () => {
  let user = getUser();
  let formattedName = formatName(user.name);
};
```

### Comments & Documentation

- **Do not add comments or JS docs unless the name of the method, variable, or code block is not self-explanatory.**

### Conditionals: Use `if`, Avoid `else`

```typescript
// ✅ GOOD - Early returns
export const UserAvatar = ({ user }: { user: User }) => {
  if (!user.avatar) {
    return <DefaultAvatar />;
  }

  if (user.isPremium) {
    return <PremiumAvatar src={user.avatar} />;
  }

  return <Avatar src={user.avatar} />;
};

// ❌ BAD - else blocks
export const UserAvatar = ({ user }: { user: User }) => {
  if (!user.avatar) {
    return <DefaultAvatar />;
  } else {
    if (user.isPremium) {
      return <PremiumAvatar src={user.avatar} />;
    } else {
      return <Avatar src={user.avatar} />;
    }
  }
};
```

## Component Best Practices

### 1. Component Structure

```typescript
// ✅ GOOD - Clean component structure
'use client';

import { getUserQuery, updateUserMutation } from '@/app/queries/users/users.queries';

interface Props {
  userId: string;
  onUpdate?: () => void;
}

export const UserProfile = ({ userId, onUpdate }: Props) => {
  // Queries - use query functions from app/queries
  const { data: user } = getUserQuery(userId);

  // Mutations
  const updateMutation = updateUserMutation(userId);

  // Handlers
  const handleUpdate = (data: UserData) => {
    updateMutation.mutate(data, {
      onSuccess: onUpdate,
    });
  };

  // Early returns
  if (!user) return null;

  // Render
  return (
    <div>
      <h1>{user.name}</h1>
      <UpdateForm onSubmit={handleUpdate} />
    </div>
  );
};
```

### 2. Composition Over Props Drilling

```typescript
// ✅ GOOD - Component composition
export const UserDashboard = () => {
  return (
    <DashboardLayout>
      <Sidebar>
        <UserNav />
      </Sidebar>
      <MainContent>
        <UserProfile />
      </MainContent>
    </DashboardLayout>
  );
};

// ❌ BAD - Props drilling
export const UserDashboard = () => {
  const user = useUser();
  return <Layout user={user} sidebar={<Nav user={user} />} content={<Profile user={user} />} />;
};
```

### 3. Server vs Client Component Strategy

```typescript
// app/posts/page.tsx
// ✅ Server Component - Initial data load
const PostsPage = async () => {
  const initialPosts = await fetch('/api/posts').then(r => r.json());

  return (
    <div>
      <h1>Posts</h1>
      <PostsList initialData={initialPosts} />
    </div>
  );
};

export default PostsPage;

// components/PostsList.tsx
// ✅ Client Component - For real-time updates and interactivity
'use client';

import { getAllPostsQuery } from '@/app/queries/posts/posts.queries';

export const PostsList = ({ initialData }: { initialData: Post[] }) => {
  const { data: posts } = getAllPostsQuery({ initialData });

  return (
    <div>
      {posts.map(post => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
};
```

### 4. React 19 Best Practices

#### The `use` Hook

- Use `use` to read resources (Promises) and Context.
- Can be called conditionally (unlike other hooks).

```typescript
import { use } from 'react';
import { ThemeContext } from './ThemeContext';

// ✅ GOOD - Reading context with use
const ThemedButton = () => {
  const theme = use(ThemeContext);
  return <button className={theme} />;
};
```

#### Refs as Props

- `forwardRef` is deprecated. Pass `ref` as a normal prop.

```typescript
// ✅ GOOD - Ref as prop
const MyInput = ({ ref, ...props }: { ref: React.Ref<HTMLInputElement> }) => {
  return <input ref={ref} {...props} />;
};
```

#### Context as Provider

- Use `<Context>` instead of `<Context.Provider>`.

```typescript
// ✅ GOOD
<ThemeContext value="dark">
  {children}
</ThemeContext>
```

#### React Compiler & Memoization

- React 19's Compiler handles most memoization automatically.
- `useMemo` and `useCallback` are less critical but still recommended for complex values/functions to be explicit.

## Responsive Design Patterns

### Breakpoints (Tailwind)

```typescript
// Mobile first breakpoints
sm: '640px'   // Small tablets
md: '768px'   // Tablets
lg: '1024px'  // Desktop
xl: '1280px'  // Large desktop
2xl: '1536px' // Extra large
```

### Layout Patterns

```typescript
// ✅ Responsive Grid
<div className="
  grid grid-cols-1           /* Mobile: single column */
  sm:grid-cols-2             /* Tablet: 2 columns */
  lg:grid-cols-3             /* Desktop: 3 columns */
  gap-4 sm:gap-6 lg:gap-8    /* Responsive gaps */
">
  {items.map(item => <Card key={item.id} {...item} />)}
</div>

// ✅ Responsive Navigation
<nav className="
  fixed bottom-0 left-0 right-0   /* Mobile: bottom nav */
  md:static md:top-0               /* Desktop: top nav */
  flex md:justify-between
  p-4 md:px-8
">
  <Logo />
  <Menu />
</nav>

// ✅ Responsive Typography
<h1 className="
  text-2xl md:text-4xl lg:text-5xl  /* Responsive font size */
  leading-tight md:leading-normal    /* Responsive line height */
">
  Title
</h1>
```

## Performance Best Practices

### 1. Code Splitting

```typescript
// ✅ Dynamic imports for heavy components
import dynamic from 'next/dynamic';

const HeavyChart = dynamic(() => import('./HeavyChart'), {
  loading: () => <ChartSkeleton />,
  ssr: false, // Disable SSR if not needed
});
```

### 2. Image Optimization

```typescript
// ✅ Next.js Image component
import Image from 'next/image';

<Image
  src={user.avatar}
  alt={user.name}
  width={200}
  height={200}
  className="rounded-full"
  priority={isAboveFold} // For images above the fold
/>
```

### 3. Memoization

```typescript
// ✅ Memoize expensive calculations
import { useMemo } from "react";
// ✅ Memoize callbacks passed to children
import { useCallback } from "react";

const sortedPosts = useMemo(
  () => posts.sort((a, b) => b.createdAt - a.createdAt),
  [posts],
);

const handleClick = useCallback(
  (id: string) => {
    updatePost(id);
  },
  [updatePost],
);
```

## Type Safety

### Strict TypeScript Rules

- **NEVER use `any` type** - always define explicit types
- **Always use defined types** - no implicit `any` or loose typing
- **For functions/methods with more than 1 parameter**: use destructuring with a `Params` interface

## Testing

- **Every change requires an integration or unit test**
- **Tests must always be written in `__tests__` directory** (unit or integration).
  - If the directory does not exist, create it.
  - Move tests from other places to it.
- **OBS:** Do not generate JS files referring to the created test file.

### Tooling & Compilation

- **NEVER emit JavaScript files** from TypeScript sources.
- `tsconfig.json` is configured with `"noEmit": true`.
- When running `tsc` manually, always ensure it does not emit files (use `--noEmit` if running on specific files, or rely on `tsconfig.json`).
- Do not commit generated `.js` or `.js.map` files.

### Enum Handling

- **Always use native TypeScript enums** with `z.enum()` - NEVER hardcode string arrays or use string literals
- In Zod v4+, `z.enum()` supports native enums directly (no need for deprecated `z.nativeEnum()`)
- Native enums facilitate reuse across the codebase (in components, utilities, etc.)
- Import enums from backend models when needed for type safety

**Example:**

```typescript
// ✅ GOOD - Import and use native enum
import { ProductType, ProductTypeSchema } from '@/connectobpc/products/models/product.model';

// Use the enum in components
if (product.type === ProductType.PRODUCT) { ... }

// Use in forms
const formSchema = z.object({
  type: ProductTypeSchema,
});

// ❌ BAD - Hardcoded strings
const formSchema = z.object({
  type: z.enum(['product', 'service']),
});
```

**Example:**

```typescript
// ✅ GOOD - Destructuring with Params interface
interface UpdateUserFormParams {
  userId: string;
  formData: FormData;
  onSuccess: () => void;
}

export const updateUserForm = async ({
  userId,
  formData,
  onSuccess,
}: UpdateUserFormParams) => {
  // Implementation
};

// ✅ GOOD - Single parameter (no destructuring needed)
export const formatUserName = (user: User) => {
  return `${user.firstName} ${user.lastName}`;
};

// ❌ BAD - Multiple parameters without destructuring
export const updateUserForm = async (
  userId: string,
  formData: FormData,
  onSuccess: () => void,
) => {
  // Implementation
};

// ❌ BAD - Using any type
export const processItems = (items: any[]) => {
  // Implementation
};
```

## State Management

### Local State

```typescript
// ✅ Use useState for local UI state
const [isOpen, setIsOpen] = useState(false);
const [selectedTab, setSelectedTab] = useState("profile");
```

### Server State

```typescript
// ✅ Use query functions from app/queries for server state
const { data, isLoading } = getAllUsersQuery();
```

### Global State

```typescript
// ✅ Use Context for theme, auth, etc.
const { theme, setTheme } = useTheme();
const { user, signOut } = useAuth();
```

## Accessibility

### 1. Semantic HTML

```typescript
// ✅ GOOD
<button onClick={handleClick}>Submit</button>
<nav>...</nav>
<main>...</main>

// ❌ BAD
<div onClick={handleClick}>Submit</div>
```

### 2. ARIA Labels

```typescript
// ✅ GOOD
<button aria-label="Close modal" onClick={onClose}>
  <XIcon />
</button>
```

### 3. Keyboard Navigation

```typescript
// ✅ Ensure interactive elements are keyboard accessible
<div
  role="button"
  tabIndex={0}
  onClick={handleClick}
  onKeyDown={(e) => e.key === 'Enter' && handleClick()}
>
  Click me
</div>
```

## Testing

- **Every change requires an integration or unit test**
- Unit test utilities and hooks
- Integration test critical user flows
- Test accessibility (ARIA labels, keyboard navigation)

## Summary Checklist

- [ ] **Every change requires an integration or unit test**
- [ ] Mobile-first design with excellent desktop usability
- [ ] Server Components by default, Client Components only when needed
- [ ] React Query functions defined in `app/queries/{featureName}/`
- [ ] NEVER use `useQuery`/`useMutation` directly in components
- [ ] Use exported query/mutation functions like `getAllUsersQuery()`, `createUserMutation()`
- [ ] All mutations go through API routes (`/api/...`)
- [ ] **DO NOT** use Server Actions
- [ ] Only pages use `export default`, components use `export const`
- [ ] Using `export const` instead of `export function`
- [ ] Using `const` instead of `let`
- [ ] Using early returns instead of `else`
- [ ] Responsive design with Tailwind breakpoints
- [ ] Optimized images with Next.js Image
- [ ] Accessible components with semantic HTML
- [ ] Code splitting for heavy components
- [ ] Proper error and loading states
- [ ] Code is simple, resilient, and performant
