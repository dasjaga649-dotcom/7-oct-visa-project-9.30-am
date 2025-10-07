# GlobalVisaBot — MVP

## Prerequisites
- Node.js 18+
- PostgreSQL
- Redis (for BullMQ)
- (Optional) Playwright dependencies (for automation worker)

## Setup (backend)
1. Copy `.env.example` -> `.env` and set:
   - POSTGRES_URL=postgres://user:pass@localhost:5432/visa
   - REDIS_URL=redis://localhost:6379
   - OPENAI_API_KEY=your_openai_api_key
   - PORT=4000

2. Install & run:
