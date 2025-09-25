## TechSavvy Blog – Turborepo Monorepo

Monorepo using Turborepo with two Next.js apps:
- `apps/web` – frontend
- `apps/api` – API app (Next.js route handlers)
- `packages/prisma` – Prisma schema and scripts

### Prerequisites
- Node.js 18+ (tested on Node 22)
- npm 10+
- Docker Desktop (for local Postgres)

### 10. Environment variables
Place in repo root `.env` and copy to apps as needed.
```
DATABASE_URL=postgresql://techsavvy:secret@localhost:5432/techsavvy_dev
JWT_SECRET=replace_with_strong_secret
API_BEARER_TOKEN=your-secure-bearer-token-here
NEXT_PUBLIC_BASE_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:3001/api
NODE_ENV=development

```


### 9. Dev & run commands
```bash
# start db
docker compose up -d

# install deps (npm workspaces)
npm install

# prisma migrate & generate
npm run -w @techsavvy/prisma migrate
npm run -w @techsavvy/prisma generate

# run apps (parallel)
npm run dev

# or run individually
cd apps/api && npm run dev
cd ../web && npm run dev
```

### Hardcoded credentials (frontend only)
- Email: `admin@techsavvy.ai`
- Password: `Pass@123`


