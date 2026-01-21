---
project: ConnectoBPC
type: Backend Architecture Guide
version: 1.1
last_updated: 2026-01-18
audience: AI Agents & Developers
---

# Backend Architecture Guide

> **For AI Agents**: For quick lookups, use [ai-quick-reference.md](./ai-quick-reference.md) to save tokens. This document provides comprehensive architectural guidelines.

## 📑 Table of Contents

- [AI Agent Guidelines](#-ai-agent-guidelines)
- [Core Principles](#core-principles)
- [Project Structure](#project-structure)
- [Next.js API Structure](#nextjs-api-structure)
- [Layer Responsibilities](#layer-responsibilities)
  - [Services](#services-services)
  - [Models](#models-models)
  - [Repositories](#repositories-repositories)
  - [Actions](#actions-actions)
  - [Handlers](#handlers-handlers)
- [Layer Interaction Rules](#layer-interaction-rules)
- [Database & Migrations](#database--migrations)
- [Code Style](#code-style)
- [Best Practices](#best-practices)
- [Example Module Structure](#example-module-structure)
- [Summary Checklist](#summary-checklist)

## 🤖 AI Agent Guidelines

### Priority Levels

- **[MANDATORY]** - Must always follow, no exceptions
- **[RECOMMENDED]** - Follow unless there's a strong reason not to
- **[OPTIONAL]** - Nice to have, use judgment

### Critical Rules for AI Agents

1. **[MANDATORY]** All backend code MUST be in `connectobpc/` folder
2. **[MANDATORY]** NEVER use Server Actions - only API routes
3. **[MANDATORY]** Use `export const`, NEVER `export function`
4. **[MANDATORY]** Use `const`, avoid `let`
5. **[MANDATORY]** Use early returns, avoid `else` blocks
6. **[MANDATORY]** NEVER use `any` type
7. **[MANDATORY]** Error messages must be deterministic (dynamic data in context)
8. **[MANDATORY]** Every change requires a test in `__tests__/` directory
9. **[MANDATORY]** Imports must always be at the top of the file

### Architecture Decision Tree

```mermaid
graph TD
    A[Implementing Feature] --> B{What type of operation?}
    B -->|Simple CRUD read| C[API Route → Repository]
    B -->|Complex operation| D[API Route → Action]
    D --> E[Action calls Repository for data]
    D --> F[Action calls Service for business rules]
    B -->|Isolated business rule| G[Create Service]
    G --> H[Service called by Action]
```

### Layer Interaction Flow

```mermaid
graph LR
    A[API Route] --> B[Action]
    A -.Simple reads.-> C[Repository]
    B --> C
    B --> D[Service]
    D --> C
    C --> E[(Database)]

    style A fill:#e1f5ff
    style B fill:#fff4e1
    style C fill:#f0e1ff
    style D fill:#e1ffe1
```

## Core Principles

### Clean Code & Simplicity

- Prioritize **resilience**, **performance**, and **simplicity** in all implementations
- Follow clean code practices
- Keep implementations straightforward and maintainable

## Project Structure

### Code Organization

All backend code must live in the `connectobpc/` folder at the project root.

```
connectobpc/
├── users/
│   ├── actions/
│   ├── services/
│   ├── repositories/
│   └── models/
├── posts/
│   ├── actions/
│   ├── services/
│   ├── repositories/
│   └── models/
└── [other-modules]/
    ├── actions/
    ├── services/
    ├── repositories/
    └── models/
```

## Next.js API Structure

### App Router (`app/api/.../route.ts`)

Route handlers should be **thin controllers** that:

- Receive and validate requests
- Call appropriate services/actions
- Handle response formatting
- Manage error responses

**What belongs in route handlers:**

- Request validation
- Response formatting
- HTTP status codes
- Error handling for HTTP layer

**What does NOT belong in route handlers:**

- Business logic
- Data transformations
- Database queries
- Complex validations

### Example

```typescript
// app/api/users/route.ts
// ✅ GOOD - Thin API route controller
export const POST = async (request: Request) => {
  const body = await request.json();

  // Only validation
  if (!body.email) {
    return Response.json({ error: "Email required" }, { status: 400 });
  }

  // Delegate to service
  const result = await userService.createUser(body);

  return Response.json(result, { status: 201 });
};

export const GET = async (request: Request) => {
  const { searchParams } = new URL(request.url);
  const filters = searchParams.get("filters");

  const users = await userService.getAllUsers(filters);

  return Response.json(users);
};

// app/api/users/[id]/route.ts
export const GET = async (
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) => {
  const { id } = await params;
  const user = await userService.getUser(id);

  if (!user) {
    return Response.json({ error: "User not found" }, { status: 404 });
  }

  return Response.json(user);
};

export const PATCH = async (
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) => {
  const { id } = await params;
  const body = await request.json();

  const user = await userService.updateUser(id, body);

  return Response.json(user);
};

export const DELETE = async (
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) => {
  const { id } = await params;
  await userService.deleteUser(id);

  return Response.json({ success: true }, { status: 204 });
};

// ❌ BAD - Business logic in route
export const POST = async (request: Request) => {
  const body = await request.json();

  // This logic should be in a service
  const existingUser = await supabase
    .from("users")
    .select()
    .eq("email", body.email)
    .single();

  if (existingUser) {
    // Complex business logic here...
  }
};
```

## Layer Responsibilities

### Services (`services/`)

**Services contain isolated, reusable business rules.**

- **Isolated business logic** that can be reused across the application
- Examples: `NotificationService.sendEmail()`, `PaymentService.processPayment()`
- Should be **stateless** and **single-purpose**
- Can be called from Actions, API routes, or other Services
- **DO NOT** orchestrate complex flows - that's the job of Actions
- Focus on doing **one thing well**

**What belongs in Services:**

- Sending emails/notifications
- Processing payments
- File uploads/storage operations
- External API integrations
- Calculations and transformations
- Specific validation rules

**What does NOT belong in Services:**

- Orchestrating multiple operations (use Actions)
- Direct database queries (use Repositories)
- HTTP request handling (use API routes)

### Models (`models/`)

- **Data Schemas & Validation**
- All data schemas must live in `connectobpc/{featureName}/models`
- **Must use `zod`** for schema definitions
- **Must use `camelCase`** for all model properties (transform from DB `snake_case` in repositories)
- **Validation logic must be encapsulated** within the model file
  - Never externalize validation logic
  - Export helper functions like `isValidUser(data)`, `getUserErrors(data)`, etc.

#### Enum Handling

- **Always use native TypeScript enums** with `z.enum()` - NEVER hardcode string arrays or use string literals
- In Zod v4+, `z.enum()` supports native enums directly (no need for deprecated `z.nativeEnum()`)
- Native enums facilitate reuse across the codebase (in repositories, services, components, etc.)
- Export enums alongside schemas for easy importing

**Example:**

```typescript
// ✅ GOOD - Native enum with z.enum (Zod v4+)
export enum ProductType {
  PRODUCT = 'product',
  SERVICE = 'service',
}

export const ProductTypeSchema = z.enum(ProductType);

export const ProductSchema = z.object({
  type: ProductTypeSchema,
  // ...
});

// Now you can use ProductType.PRODUCT in your code
if (product.type === ProductType.PRODUCT) { ... }

// ❌ BAD - Hardcoded string array
export const ProductTypeSchema = z.enum(['product', 'service']);

// ❌ BAD - String literal union
export const ProductSchema = z.object({
  type: z.union([z.literal('product'), z.literal('service')]),
  // ...
});

// ❌ DEPRECATED - z.nativeEnum (use z.enum in Zod v4+)
export const ProductTypeSchema = z.nativeEnum(ProductType);
```

### Repositories (`repositories/`)

- **Data access layer**
- Direct database interactions
- Query construction
- **Return Types**: Must return domain models, single model, or IDs
  - **NEVER** return raw database data directly
- **Mappers**: Must implement mapper methods to convert raw DB data to domain models
- **Must use `supabaseAdmin` client internally** (import from `lib/supabase/admin`)
- **Methods must NOT accept a Supabase client instance as a parameter**
- **Every repository must convert fetched data to the corresponding domain model; never return raw data. Each fetch method must use a `toDomain` mapper.**

### Actions (`actions/`)

**Actions orchestrate complex operations by composing Repositories and Services.**

- **Composition layer** that coordinates multiple operations
- Examples: `CreateUserAction`, `PublishPostAction`, `ProcessOrderAction`
- Can be called from API routes, handlers, or background jobs
- **Orchestrate the flow**: validate → persist → notify → log
- Compose calls to Repositories (data) and Services (isolated business rules)

**What belongs in Actions:**

- Validating input data
- Calling Repositories to persist/fetch data
- Calling Services for specific business rules (emails, payments, etc.)
- Coordinating the sequence of operations
- Handling complex workflows

**What does NOT belong in Actions:**

- Direct database queries (use Repositories)
- Isolated business logic (use Services)
- HTTP handling (use API routes)

**Action Examples:**

```typescript
// connectobpc/users/actions/CreateUserAction.ts
export class CreateUserAction {
  execute = async (data: { email: string; name: string }): Promise<User> => {
    // 1. Validate data
    const existing = await userRepository.findByEmail(data.email);
    if (existing) {
      throw new ValidationError("Email already exists", { email: data.email });
    }

    // 2. Persist to database
    const user = await userRepository.create(data);

    // 3. Call service for isolated business rule (send email)
    await notificationService.sendWelcomeEmail({
      email: user.email,
      name: user.name,
    });

    return user;
  };
}

// connectobpc/posts/actions/PublishPostAction.ts
export class PublishPostAction {
  execute = async (postId: string, userId: string): Promise<Post> => {
    // 1. Validate ownership
    const post = await postRepository.findById(postId);
    if (!post || post.userId !== userId) {
      throw new UnauthorizedError("Cannot publish this post");
    }

    // 2. Update post status
    const publishedPost = await postRepository.update(postId, {
      status: PostStatus.PUBLISHED,
      publishedAt: new Date(),
    });

    // 3. Notify followers (isolated business rule)
    await notificationService.notifyFollowers({
      userId,
      postId,
      message: "New post published",
    });

    return publishedPost;
  };
}
```

### Handlers (`handlers/`)

- **Event handlers**
- Background job processors
- Webhook receivers
- Scheduled tasks

## Layer Interaction Rules

### When to Call Each Layer

#### API Routes Can Call:

1. **Actions** - For complex operations that need orchestration

   ```typescript
   // ✅ GOOD - Complex operation with multiple steps
   const user = await new CreateUserAction().execute(data);
   ```

2. **Repositories** - For simple CRUD operations (especially reads)

   ```typescript
   // ✅ GOOD - Simple read operation
   const users = await userRepository.findAll();
   ```

3. **Services** - For isolated business rules (rarely, prefer Actions)
   ```typescript
   // ⚠️ OK - But consider wrapping in an Action for complex flows
   await notificationService.sendEmail({ to, subject, body });
   ```

#### Actions Should Call:

1. **Repositories** - To persist or fetch data

   ```typescript
   // ✅ GOOD - Fetch/persist data
   const user = await userRepository.create(data);
   ```

2. **Services** - For isolated business rules

   ```typescript
   // ✅ GOOD - Call isolated business logic
   await notificationService.sendWelcomeEmail(user);
   ```

3. **Other Actions** - When composing complex workflows (use sparingly)
   ```typescript
   // ⚠️ OK - But avoid deep nesting
   await new SendNotificationAction().execute(userId, message);
   ```

#### Services Should Call:

1. **Repositories** - To fetch data if needed

   ```typescript
   // ✅ GOOD - Fetch data for business logic
   const user = await userRepository.findById(userId);
   ```

2. **Other Services** - To compose isolated business rules

   ```typescript
   // ✅ GOOD - Compose services
   await emailService.send(email, content);
   ```

3. **External APIs** - For integrations
   ```typescript
   // ✅ GOOD - External service calls
   await stripeClient.charges.create(params);
   ```

### Forbidden Patterns

```typescript
// ❌ NEVER - Action → Service → Repository
// This adds unnecessary indirection
export class CreateUserAction {
  execute = async (data) => {
    // BAD: Calling a service that just wraps a repository
    return await userService.create(data);
  };
}

// Instead, Actions should call Repositories directly:
// ✅ GOOD - Action → Repository
export class CreateUserAction {
  execute = async (data) => {
    return await userRepository.create(data);
  };
}

// ❌ NEVER - Service → Action
// Services should not orchestrate; that's Action's job
export const notificationService = {
  sendWelcome: async (user) => {
    // BAD: Service calling an Action
    await new CreateNotificationAction().execute(user.id);
  },
};

// ❌ NEVER - Repository → Service or Action
// Repositories should only interact with the database
const create = async (data) => {
  const result = await supabaseAdmin.from("users").insert(data);
  // BAD: Repository calling a service
  await notificationService.send(result.email);
  return result;
};
```

### Recommended Flow Patterns

```typescript
// Pattern 1: Simple Read (API → Repository)
// ✅ GOOD for basic fetches
export const GET = async (req, { params }) => {
  const user = await userRepository.findById(params.id);
  return Response.json(user);
};

// Pattern 2: Complex Operation (API → Action → Repository + Service)
// ✅ GOOD for operations with multiple steps
export const POST = async (request: Request) => {
  const body = await request.json();
  // Action orchestrates: validate → persist → notify
  const user = await new CreateUserAction().execute(body);
  return Response.json(user, { status: 201 });
};

// CreateUserAction implementation:
export class CreateUserAction {
  execute = async (data: CreateUserData) => {
    // Validate
    const existing = await userRepository.findByEmail(data.email);
    if (existing) throw new ValidationError("Email exists");

    // Persist
    const user = await userRepository.create(data);

    // Notify (isolated business rule)
    await notificationService.sendWelcomeEmail(user);

    return user;
  };
}

// Pattern 3: Isolated Business Rule (Service)
// ✅ GOOD for reusable logic
export const notificationService = {
  sendWelcomeEmail: async (user: User) => {
    const template = await templateRepository.findByName("welcome");
    const content = renderTemplate(template, user);
    await emailProvider.send({
      to: user.email,
      subject: "Welcome!",
      html: content,
    });
  },
};
```

### Decision Tree

```
Need to handle a request?
│
├─ Simple CRUD read?
│  └─ API Route → Repository
│
├─ Complex operation (multiple steps)?
│  └─ API Route → Action → Repository + Services
│
└─ Isolated business rule (email, payment)?
   └─ Create a Service, call from Action
```

## Database & Migrations

### Migrations

- **All database changes must use migrations.**
- Create new migrations in `supabase/migrations/`.
- Use the Supabase CLI pattern for migration files (timestamp prefix).
- Example: `20240101000000_description.sql`
- We will use the Supabase CLI to manage migrations.

### Row Level Security (RLS)

**Important:** Enable RLS but configure it for **service role only**.

```sql
-- ✅ GOOD - RLS enabled but allows service role
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role can do everything"
ON users
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);
```

**Philosophy:**

- The **application** handles permissions and role-based access control
- The **database** should not enforce user-level permissions
- RLS is enabled for security but configured to allow service role full access
- Application layer validates user permissions before database operations

## Code Style

### Imports

- **Imports must always be at the top of the file.**

### Exports: Use `export const`, Never `export function`

```typescript
// ✅ GOOD - export const
export const getUser = async (id: string) => {
  const user = await userRepository.findById(id);
  return user;
};

export const processUsers = (users: User[]) => {
  return users.map(transformUser);
};

// ❌ BAD - export function
export function getUser(id: string) {
  // ...
}

export async function processUsers(users: User[]) {
  // ...
}
```

### Variables: Use `const`, Avoid `let`

```typescript
// ✅ GOOD
const user = await getUser(id);
const users = data.map((item) => transformUser(item));

// ❌ BAD
let user = await getUser(id);
let count = 0;
for (let i = 0; i < items.length; i++) {
  count++;
}
```

### Conditionals: Use `if`, Avoid `else`

Use early returns instead of `else` blocks:

```typescript
// ✅ GOOD - Early returns
const processUser = (user: User) => {
  if (!user.email) {
    return null;
  }

  if (user.isBlocked) {
    return { status: "blocked" };
  }

  return { status: "active", user };
};

// ❌ BAD - else blocks
const processUser = (user: User) => {
  if (!user.email) {
    return null;
  } else {
    if (user.isBlocked) {
      return { status: "blocked" };
    } else {
      return { status: "active", user };
    }
  }
};
```

### Comments & Documentation

- **Do not add comments or JS docs unless the name of the method, variable, or code block is not self-explanatory.**

## Best Practices

### 1. Separation of Concerns

Each layer has a single responsibility. Do not mix concerns.

### 2. Dependency Direction

```
API Routes → Actions → Repositories + Services → Database
         ↘ Repositories (simple reads)
```

**Allowed Dependencies:**

- API Routes → Actions
- API Routes → Repositories (for simple reads)
- Actions → Repositories
- Actions → Services
- Services → Repositories
- Services → Other Services

**Forbidden Dependencies:**

- ❌ Actions → Services → Repositories (adds unnecessary indirection)
- ❌ Services → Actions (Services should not orchestrate)
- ❌ Repositories → Services (Repositories should only access data)
- ❌ Repositories → Actions (Repositories should only access data)

Never import in the opposite direction of the allowed flow.

### 3. Error Handling

- **Always use typed errors from `connectobpc/errors`**
- All custom errors must extend `AbstractError`
- Available error types:
  - `ValidationError` - for validation failures
  - `NotFoundError` - for resource not found
  - `UnauthorizedError` - for authorization failures
  - `DatabaseError` - for database operation failures
  - `UnexpectedError` - for unexpected runtime errors
- Never use raw `Error` class in backend code
- Handle errors at appropriate layers
- Return meaningful error messages with optional context
- **Error messages must be deterministic**
  - Error messages should be static and predictable
  - Non-deterministic data (IDs, timestamps, dynamic values) must be placed in the `context` parameter
  - This ensures consistent error handling and easier debugging

### 4. Type Safety

- Use TypeScript strictly
- Define clear interfaces/types
- **NEVER use `any` type** - always define explicit types
- **Always use defined types** - no implicit `any` or loose typing
- **For methods with more than 1 parameter**: use destructuring with a `Params` interface

**Example:**

```typescript
// ✅ GOOD - Destructuring with Params interface
interface CreateUserParams {
  email: string;
  name: string;
  age: number;
}

export const createUser = async ({ email, name, age }: CreateUserParams) => {
  // Implementation
};

// ✅ GOOD - Single parameter (no destructuring needed)
export const getUserById = async (userId: string) => {
  // Implementation
};

// ❌ BAD - Multiple parameters without destructuring
export const createUser = async (email: string, name: string, age: number) => {
  // Implementation
};

// ❌ BAD - Using any type
export const processData = async (data: any) => {
  // Implementation
};
```

### 5. Performance

- Use database indexes appropriately
- Implement pagination for list queries
- Cache when appropriate
- Optimize N+1 queries

### 6. Testing

- Unit test services and actions
- Integration test repositories
- Test edge cases and error scenarios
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

## Example Module Structure

```typescript
// models/user.model.ts
export interface User {
  id: string;
  email: string;
  name: string;
}

// repositories/user.repository.ts
import { supabaseAdmin } from "@/lib/supabase/admin";

const findById = async (id: string): Promise<User | null> => {
  const { data } = await supabaseAdmin
    .from("users")
    .select()
    .eq("id", id)
    .single();
  return data;
};

const findByEmail = async (email: string): Promise<User | null> => {
  const { data } = await supabaseAdmin
    .from("users")
    .select()
    .eq("email", email)
    .single();
  return data;
};

const create = async (userData: Omit<User, "id">): Promise<User> => {
  const { data } = await supabaseAdmin
    .from("users")
    .insert(userData)
    .select()
    .single();
  return data;
};

export const userRepository = {
  findById,
  findByEmail,
  create,
};

// services/notification.service.ts
export const notificationService = {
  sendWelcomeEmail: async (user: User): Promise<void> => {
    // Isolated business rule: send welcome email
    const template = "Welcome to Marketilhar, {{name}}!";
    const content = template.replace("{{name}}", user.name);

    await emailProvider.send({
      to: user.email,
      subject: "Welcome!",
      html: content,
    });
  },

  sendPasswordReset: async (email: string, token: string): Promise<void> => {
    // Isolated business rule: send password reset
    const resetLink = `https://app.com/reset?token=${token}`;
    await emailProvider.send({
      to: email,
      subject: "Reset your password",
      html: `Click here: ${resetLink}`,
    });
  },
};

// actions/CreateUserAction.ts
import { ValidationError } from "@/itsonlyfriends/errors";

export class CreateUserAction {
  execute = async (data: { email: string; name: string }): Promise<User> => {
    // 1. Validate email is unique
    const existing = await userRepository.findByEmail(data.email);

    if (existing) {
      // ✅ GOOD - Deterministic message, dynamic data in context
      throw new ValidationError("Email already exists", { email: data.email });
    }

    // 2. Create user in database
    const user = await userRepository.create(data);

    // 3. Send welcome email (isolated business rule)
    await notificationService.sendWelcomeEmail(user);

    return user;
  };
}

// ❌ BAD - Non-deterministic message with embedded dynamic data
throw new ValidationError(`Email ${data.email} already exists`);

// ✅ GOOD - Deterministic message with context
throw new ValidationError("Email already exists", { email: data.email });

// ❌ BAD - Timestamp in message
throw new ValidationError(
  `User created at ${new Date().toISOString()} is invalid`,
);

// ✅ GOOD - Timestamp in context
throw new ValidationError("User data is invalid", {
  createdAt: new Date().toISOString(),
});

// More error handling examples:

// ❌ BAD - Database error code in message
if (error.code === "PGRST116") {
  throw new DatabaseError(`Database error PGRST116: ${error.message}`);
}

// ✅ GOOD - Error code in context
if (error.code === "PGRST116") {
  throw new DatabaseError("Database query failed", {
    code: error.code,
    details: error.message,
  });
}

// app/api/users/route.ts
export const POST = async (request: Request) => {
  try {
    const body = await request.json();

    if (!body.email || !body.name) {
      return Response.json(
        { error: "Email and name required" },
        { status: 400 },
      );
    }

    // ✅ GOOD - Complex operation uses Action
    const user = await new CreateUserAction().execute(body);
    return Response.json(user, { status: 201 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 400 });
  }
};

export const GET = async (request: Request) => {
  try {
    // ✅ GOOD - Simple read uses Repository directly
    const users = await userRepository.findAll();
    return Response.json(users);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
};

// app/api/users/[id]/route.ts
export const GET = async (
  request: Request,
  { params }: { params: { id: string } },
) => {
  try {
    // ✅ GOOD - Simple read uses Repository
    const user = await userRepository.findById(params.id);

    if (!user) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    return Response.json(user);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
};

export const PATCH = async (
  request: Request,
  { params }: { params: { id: string } },
) => {
  try {
    const body = await request.json();

    // ✅ GOOD - Complex operation with validation uses Action
    const user = await new UpdateUserAction().execute({
      userId: params.id,
      data: body,
    });

    return Response.json(user);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 400 });
  }
};

export const DELETE = async (
  request: Request,
  { params }: { params: { id: string } },
) => {
  try {
    // ✅ GOOD - Deletion might need validation, use Action
    await new DeleteUserAction().execute(params.id);
    return Response.json({ success: true }, { status: 204 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 400 });
  }
};
```

## Summary Checklist

- [ ] Code lives in `itsonlyfriends/` folder
- [ ] API routes are thin controllers only
- [ ] **Services contain isolated, reusable business rules** (emails, payments, etc.)
- [ ] **Actions orchestrate operations** by composing Repositories + Services
- [ ] Simple reads call Repositories directly from API routes
- [ ] Complex operations call Actions from API routes
- [ ] **NEVER** chain Action → Service → Repository
- [ ] Data access lives in repositories
- [ ] Migrations are in `supabase/migrations/`
- [ ] RLS enabled for service role only
- [ ] Using `export const` instead of `export function`
- [ ] Using `const` instead of `let`
- [ ] Using early returns instead of `else`
- [ ] Code is simple, resilient, and performant
- [ ] **DO NOT** use Server Actions

## HTTP Client Usage

### Overview

We use a custom `HttpClient` wrapper around `axios` for all HTTP requests from the frontend to the backend API. This ensures consistent error handling, automatic retries, and type safety.

### Location

The HTTP client is located at `lib/http/http-client.ts`.

### Usage

**Do NOT use `fetch` directly.** Always use the exported `httpClient` instance.

```typescript
import { httpClient } from "@/lib/http/http-client";

// GET request
const users = await httpClient.get<User[]>("/api/users");

// POST request
const newUser = await httpClient.post<User>("/api/users", { name: "John" });

// PUT request
const updatedUser = await httpClient.put<User>("/api/users/1", {
  name: "John Doe",
});

// DELETE request
await httpClient.delete("/api/users/1");
```

### Features

- **Type Safety**: All methods are generic, allowing you to specify the expected response type.
- **Error Handling**: Automatically throws `HttpRequestError` for non-2xx responses.
- **Interceptors**: Logs requests and responses in development.
- **Retries**: Automatically retries failed requests (network errors, 5xx) with exponential backoff.
- **FormData**: Automatically handles `FormData` (no need to set Content-Type manually, though explicit `multipart/form-data` is supported if needed).

### Error Handling

The client throws `HttpRequestError` which contains:

- `message`: A user-friendly error message (in Portuguese).
- `status`: The HTTP status code.
- `url`: The request URL.
- `data`: The error response data from the server.

```typescript
try {
  await httpClient.get("/api/users/1");
} catch (error) {
  if (error instanceof HttpRequestError) {
    console.error(error.message); // "Recurso não encontrado" (404)
  }
}
```
