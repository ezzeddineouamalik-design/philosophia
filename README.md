# PHILOSOPHIA — setup and deployment

## Status
Type-checked and production-built locally (`tsc`, `next build`) with dummy env vars. **Not run against a real Supabase project or AI key** — those paths are untested until you configure credentials.

## 1. Supabase
1. Create a project at supabase.com.
2. SQL Editor: run `supabase/schema.sql`, then `supabase/002_analysis_library.sql` (adds text analyses, PDF library, private `resources` bucket and its policies).
3. Authentication > Providers: Email enabled. Authentication > URL Configuration: set Site URL to your Vercel URL (and `http://localhost:3000` for local work) and add the same under Redirect URLs. Decide whether to keep "Confirm email" on (recommended in production).
4. Settings > API: copy the Project URL and the `anon` public key.

## 2. Environment variables
| Name | Where | Value |
|---|---|---|
| NEXT_PUBLIC_SUPABASE_URL | local + Vercel | Project URL |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | local + Vercel | anon key |
| ANTHROPIC_API_KEY | server only, never `NEXT_PUBLIC_` | key from console.anthropic.com |
| AI_MODEL | optional | defaults to `claude-sonnet-4-6` |
Never use the Supabase `service_role` key in this app. Row Level Security protects the data.

## 3. Run locally
`cp .env.example .env.local`, fill it, then `npm install && npm run dev`.

## 4. First admin
Sign up on `/login`, then in the SQL Editor: `update profiles set role='admin' where id='<your user id from Authentication > Users>';`
The admin area is `/admin` (lessons) and `/admin/resources` (PDFs).

## 5. Deploy on Vercel
1. Push the project to a GitHub repository.
2. vercel.com > Add New Project > import the repo (framework: Next.js, defaults are fine).
3. Add the environment variables above, then Deploy.
4. Copy the production URL into Supabase Site URL / Redirect URLs (step 1.3).
5. Check: sign up, sign in, open `/admin`, create and publish a lesson, open it, add to favorites, ask the tutor.

## Limits and notes
- PDF uploads through the admin page are capped at 4 MB (Vercel's request-body limit). For larger files, upload to the `resources` bucket in the Supabase dashboard and insert the `resources` row with the same `file_path`.
- Downloads use 60-second signed URLs; premium files are hidden by policy from non-premium users.
- Premium access: `profiles.plan` is set by hand (`update profiles set plan='premium' ...`). No payment provider is connected.
- Lesson text of premium lessons is hidden in the page but not blocked by the database; move it to a protected column before selling it.

## Not built yet
Philosophers database, concepts dictionary, admin screens for them, Arabic sample lessons, Bac exam archive, quizzes UI, French interface.
