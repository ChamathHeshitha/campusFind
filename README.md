# CampusFind

University lost & found app — React, TypeScript, Vite, Tailwind, Supabase.

## Local development

```bash
npm install
cp .env.example .env.local   # fill in your Supabase URL + anon key
npm run dev
```

Run `supabase/schema.sql` in your Supabase project's SQL editor to create the tables.

## Deploy to GitHub Pages

1. Push this repo to GitHub (branch `main`).
2. Repo **Settings → Secrets and variables → Actions → New repository secret**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Repo **Settings → Pages → Source: GitHub Actions**.
4. Push to `main` (or run the workflow manually in the Actions tab).

Your site will be at `https://<username>.github.io/<repo-name>/`.

5. In Supabase **Authentication → URL Configuration**, set the Site URL to that address
   and add it to Redirect URLs.
