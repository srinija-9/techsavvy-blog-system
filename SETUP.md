# Setup Guide

## Database Setup

1. Create a PostgreSQL database
2. Set up environment variables in `apps/api/.env.local`:

```bash
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/techsavvy_blog"

# API Authentication
API_BEARER_TOKEN="your-secure-bearer-token-here"
```

3. Run database migrations:

```bash
cd packages/prisma
npm run migrate
```

4. Generate Prisma client:

```bash
cd apps/api
npx prisma generate --schema ../../packages/prisma/prisma/schema.prisma
```

## API Endpoints

### Public Endpoints
- `GET /api/blogs-list?search=&page=&limit` - List blogs with pagination
- `GET /api/blogs-list-details?slug=...` - Get blog details by slug
- `GET /api/faq-details?slug=...` - Get FAQ details by slug
- `GET /api/list-blog-category` - List all blog categories

### Protected Endpoints (require Bearer token)
- `POST /api/add-blog-category` - Add new category
- `PATCH /api/update-blog-category/[value]` - Update category
- `POST /api/create-blog` - Create new blog
- `POST /api/add-faq` - Add new FAQ
- `PATCH /api/update-faq/[faqId]` - Update FAQ

## Usage Examples

### Create a category first:
```bash
curl -X POST http://localhost:3001/api/add-blog-category \
  -H "Authorization: Bearer your-secure-bearer-token-here" \
  -H "Content-Type: application/json" \
  -d '{"name": "Technology", "value": "tech"}'
```

### Create a blog:
```bash
curl -X POST http://localhost:3001/api/create-blog \
  -H "Authorization: Bearer your-secure-bearer-token-here" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My First Blog Post",
    "description": "This is a test blog post",
    "slug": "my-first-blog-post",
    "content": "<p>This is the content of my blog post.</p>",
    "meta": {"title": "My First Blog Post", "description": "Test post"},
    "category": "tech",
    "thumbnail": "https://example.com/image.jpg"
  }'
```
