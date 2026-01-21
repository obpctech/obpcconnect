---
project: ItsOnlyFriends
type: AI Quick Reference
version: 1.0
last_updated: 2025-11-30
purpose: Compact reference guide for AI agents to reduce token usage
---

# AI Quick Reference - ItsOnlyFriends

> **Purpose**: Ultra-compact guide for AI agents. Use this for quick lookups instead of full architecture docs to save tokens.

## 📋 Essential Rules

### Backend Rules

| Rule ID | Priority  | Rule                                          | Location       |
| ------- | --------- | --------------------------------------------- | -------------- |
| BE-001  | MANDATORY | All backend code in `itsonlyfriends/` folder  | Root           |
| BE-002  | MANDATORY | Use `export const`, NEVER `export function`   | All files      |
| BE-003  | MANDATORY | Use `const`, avoid `let`                      | All files      |
| BE-004  | MANDATORY | Use early returns, avoid `else`               | All files      |
| BE-005  | MANDATORY | Imports always at top of file                 | All files      |
| BE-006  | MANDATORY | NEVER use `any` type                          | All files      |
| BE-007  | MANDATORY | Use destructuring for 2+ params               | Functions      |
| BE-008  | MANDATORY | Use typed errors from `itsonlyfriends/errors` | Error handling |
| BE-009  | MANDATORY | Error messages must be deterministic          | Error handling |
| BE-010  | MANDATORY | Use `supabaseAdmin` in repositories           | Repositories   |
| BE-011  | MANDATORY | Repositories must use `toDomain` mappers      | Repositories   |
| BE-012  | MANDATORY | Models use `camelCase`, DB uses `snake_case`  | Models         |
| BE-013  | MANDATORY | Use native enums with `z.enum()`              | Models         |
| BE-014  | MANDATORY | Tests in `__tests__` directory                | Testing        |
| BE-015  | MANDATORY | NEVER emit JS files (`noEmit: true`)          | Compilation    |
| BE-016  | MANDATORY | DO NOT use Server Actions                     | Architecture   |

### Frontend Rules

| Rule ID | Priority  | Rule                                     | Location          |
| ------- | --------- | ---------------------------------------- | ----------------- |
| FE-001  | MANDATORY | Pages use `export default`               | `app/**/page.tsx` |
| FE-002  | MANDATORY | Components use `export const`            | Components        |
| FE-003  | MANDATORY | NEVER call hooks directly in components  | Components        |
| FE-004  | MANDATORY | Create query functions in `app/queries/` | Queries           |
| FE-005  | MANDATORY | All queries fetch from `/api/*` routes   | Queries           |
| FE-006  | MANDATORY | Use Server Components by default         | Components        |
| FE-007  | MANDATORY | Client Components only when needed       | Components        |
| FE-008  | MANDATORY | Mobile-first responsive design           | Styling           |
| FE-009  | MANDATORY | Use `const`, avoid `let`                 | All files         |
| FE-010  | MANDATORY | NEVER use `any` type                     | All files         |
| FE-011  | MANDATORY | Tests in `__tests__` directory           | Testing           |

## 🏗️ Architecture Patterns

### Backend Layer Flow

```
API Route → Action → Repository + Service
         ↘ Repository (simple reads only)
```

**Decision Matrix:**

| Scenario               | Use                           | Example                            |
| ---------------------- | ----------------------------- | ---------------------------------- |
| Simple CRUD read       | API → Repository              | `GET /api/users`                   |
| Complex operation      | API → Action → Repo + Service | `POST /api/users` (create + email) |
| Isolated business rule | Service                       | Email sending, payment processing  |

### Frontend Component Strategy

| Component Type   | When to Use                        | Example                          |
| ---------------- | ---------------------------------- | -------------------------------- |
| Server Component | Static content, SEO, data fetching | Page layouts, headers            |
| Client Component | Interactivity, state, effects      | Forms, modals, interactive lists |

## 📁 File Structure

### Backend Module Structure

```
itsonlyfriends/
├── {feature}/
│   ├── models/          # Zod schemas, types, enums
│   ├── repositories/    # Database access, toDomain mappers
│   ├── services/        # Isolated business rules
│   ├── actions/         # Orchestration layer
│   └── __tests__/       # Tests (unit + integration)
```

### Frontend Structure

```
app/
├── queries/
│   └── {feature}/
│       └── {feature}.queries.ts  # Query/mutation functions
├── api/
│   └── {feature}/
│       └── route.ts              # API routes
└── {feature}/
    └── page.tsx                   # Pages (export default)

components/
└── {Feature}/
    └── {Component}.tsx            # Components (export const)
```

## 🚫 Common Anti-Patterns

### Backend

- ❌ Action → Service → Repository (unnecessary indirection)
- ❌ Service → Action (services don't orchestrate)
- ❌ Repository → Service/Action (repos only access data)
- ❌ Business logic in API routes
- ❌ Using `export function`
- ❌ Using `let` instead of `const`
- ❌ Using `else` blocks
- ❌ Non-deterministic error messages
- ❌ Hardcoded string enums

### Frontend

- ❌ Calling `useQuery`/`useMutation` directly in components
- ❌ Components using `export default`
- ❌ Client Components by default
- ❌ Fetching from server actions in queries
- ❌ Using `export function`

## 🎯 Quick Decisions

### "Should I create an Action or Service?"

```mermaid
graph TD
    A[Need to implement logic] --> B{Orchestrating multiple steps?}
    B -->|Yes| C[Create Action]
    B -->|No| D{Isolated reusable rule?}
    D -->|Yes| E[Create Service]
    D -->|No| F{Simple data access?}
    F -->|Yes| G[Use Repository]
    F -->|No| C
```

### "Server or Client Component?"

```mermaid
graph TD
    A[Creating component] --> B{Needs interactivity?}
    B -->|Yes| C[Client Component]
    B -->|No| D{Needs state/effects?}
    D -->|Yes| C
    D -->|No| E{Uses browser APIs?}
    E -->|Yes| C
    E -->|No| F[Server Component]
```

## 📝 Code Templates

### Backend Action Template

```typescript
// itsonlyfriends/{feature}/actions/{Action}.ts
import { ValidationError } from '@/itsonlyfriends/errors';

export class CreateFeatureAction {
  execute = async (data: CreateData): Promise<Feature> => {
    // 1. Validate
    const existing = await featureRepository.findByX(data.x);
    if (existing) {
      throw new ValidationError('Feature already exists', { x: data.x });
    }

    // 2. Persist
    const feature = await featureRepository.create(data);

    // 3. Side effects (services)
    await notificationService.notify(feature);

    return feature;
  };
}
```

### Frontend Query Template

```typescript
// app/queries/{feature}/{feature}.queries.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

const featureKeys = {
  all: ['features'] as const,
  lists: () => [...featureKeys.all, 'list'] as const,
  list: (filters?: Filters) => [...featureKeys.lists(), filters] as const,
  details: () => [...featureKeys.all, 'detail'] as const,
  detail: (id: string) => [...featureKeys.details(), id] as const,
};

const fetchFeature = async (id: string) => {
  const response = await fetch(`/api/features/${id}`);
  if (!response.ok) throw new Error('Failed to fetch');
  return response.json();
};

export const getFeatureQuery = (id: string) => {
  return useQuery({
    queryKey: featureKeys.detail(id),
    queryFn: () => fetchFeature(id),
    enabled: !!id,
  });
};
```

## 🔍 Error Handling

### Typed Errors (Backend)

```typescript
// ✅ GOOD
throw new ValidationError('Email already exists', { email: data.email });
throw new NotFoundError('User not found', { userId });
throw new UnauthorizedError('Cannot access resource', { resourceId });
throw new DatabaseError('Query failed', { code: error.code });

// ❌ BAD
throw new Error(`Email ${data.email} already exists`); // Non-deterministic
throw new Error('User not found'); // Not typed
```

## 📊 Testing Requirements

- **Every change requires a test** (unit or integration)
- **Tests location**: `__tests__/` directory
- **DO NOT** generate `.js` files for tests
- **Repository tests**: Integration tests with real DB
- **Service/Action tests**: Unit tests with mocks

## 🔗 Quick Links

For detailed information, see:

- [architecture-backend.md](./architecture-backend.md) - Full backend architecture
- [architecture-frontend.md](./architecture-frontend.md) - Full frontend architecture
