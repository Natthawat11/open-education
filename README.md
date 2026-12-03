# OPEN EDUCATION

**Knowledge Without Boundaries.**

An open, global-first learning platform that combines structured academic pathways, community knowledge, and AI-assisted teaching.

## Principles
- Open access to public learning resources
- Learner freedom with clear academic structure
- Transparent sources, licensing, and review status
- AI as a learning companion, not an authority
- Privacy, accessibility, and provider independence

## Stack
Next.js App Router, TypeScript, Tailwind CSS, Supabase (Auth/Postgres/Storage), and an AI provider adapter.

## Getting started
1. Install Node.js 20.9+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Run `npm run dev`.

Supabase and AI features remain optional until their environment variables are configured.

## Database foundation
The initial PostgreSQL schema is versioned in `supabase/migrations/`. It covers profiles and trusted role assignments, faculties, courses, modules, lessons, knowledge nodes and relations, reviewed content versions and sources, enrollments, and private learning progress. The migration enables Row Level Security on every application table and grants public read access only to published catalog content.

Apply migrations only to the intended Supabase project (`open-education` in the `VANTIS` organization) after verifying the project reference in the Supabase Dashboard. Never commit database passwords, service-role keys, or other secrets. The browser may use only the publishable/anon key; privileged operations must run server-side.

## Project status
Early foundation (0.1.0). Public landing page, course catalog, knowledge explorer, Supabase sign-in/sign-up actions, email confirmation callback, protected learner dashboard, and session-refresh middleware are in the repository. The initial database migration is committed. Verify its applied state in the VANTIS Supabase project before enabling database-backed catalog features. Content management, learning progress UI, and AI tutoring remain in progress.

## License
The source code is intended to be open source. Educational content may have separate licenses; check each resource's attribution and license metadata.
