# Setting up online play (Supabase + GitHub Pages)

The website is static, so profiles, shared answers and live games are stored in a free **Supabase**
project. The site lives at **https://tommymalvar.github.io/Nutrition_Showdown/** (GitHub Pages).
Because the live address is already known, you only enter it once, in step 3.

## 1. Turn on GitHub Pages (once)
Repo **Settings > Pages > Build and deployment > Source: GitHub Actions**.
Every push to `main` then rebuilds and publishes the site automatically.

## 2. Create the Supabase project and tables
1. Go to https://supabase.com, sign up, click **New project** (any name, pick and save a database password).
2. Wait about a minute, then open **SQL Editor > New query**.
3. Paste the entire contents of `supabase/schema.sql` and click **Run**. It should say "Success".

## 3. Tell Supabase your site address (one time, covers invite emails too)
**Authentication > URL Configuration**:
- **Site URL:** `https://tommymalvar.github.io/Nutrition_Showdown/`
- **Redirect URLs:** add `https://tommymalvar.github.io/Nutrition_Showdown/**`

(Only for testing on your own computer, also add `http://localhost:5173/**`.)

## 4. Give the site its two keys
In Supabase: **Project Settings > API**. Copy the **Project URL** and the **anon public** key
(never the `service_role` key).

- **For the live site:** GitHub repo **Settings > Secrets and variables > Actions > New repository secret**.
  Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Then **Actions > Deploy to GitHub Pages > Run workflow**
  so the site rebuilds with them.
- **For testing on your computer:** copy `.env.example` to `.env.local`, paste the same two values,
  and restart `npm run dev`.

## 5. Make the invite email read like an invite (optional)
**Authentication > Emails > Magic Link** template: change the subject and text to something like
"You're invited to a Nutrition Showdown 1v1. Click to join." Keep the `{{ .ConfirmationURL }}` link.

## Email limits
Supabase's built-in mailer is free but allows only a few emails per hour from a generic sender.
Fine for testing and a class demo. For heavier use, connect your own sender under
**Authentication > SMTP Settings**.

## Testing with two "computers"
Open the live site in two different browsers (e.g. Chrome and Edge), each signed in as a different person,
using two real email inboxes you can open.
