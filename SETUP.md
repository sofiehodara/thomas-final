# Setting up online play (Supabase)

The website itself is static, so live games, profiles and shared answers are stored in a free
**Supabase** project. You do this once.

## 1. Create the project
1. Go to https://supabase.com, sign up, click **New project** (any name, pick a database password, save it somewhere).
2. Wait about a minute for it to finish creating.

## 2. Create the tables
1. In the left menu open **SQL Editor** > **New query**.
2. Paste the entire contents of `supabase/schema.sql` and click **Run**. It should say "Success".

## 3. Allow the sign-in links to come back to your site
Open **Authentication > URL Configuration**:
- **Site URL:** `http://localhost:5173/` for now (switch to your GitHub Pages address when you deploy)
- **Redirect URLs** (add both):
  - `http://localhost:5173/**`
  - `https://tommymalvar.github.io/Nutrition_Showdown/**`

## 4. Make the email read like an invite (optional but nice)
**Authentication > Emails > Magic Link** template. Change the subject and text to something like
"You're invited to a Nutrition Showdown 1v1 - click to join." Keep the `{{ .ConfirmationURL }}` link in the body.

## 5. Give the website its two keys
1. **Project Settings > API**. Copy the **Project URL** and the **anon public** key.
   (The anon key is meant to be public. Never use the `service_role` key here.)
2. In the project folder copy `.env.example` to `.env.local` and paste the two values in.
3. Stop and restart `npm run dev`.

## Email limits
Supabase's built-in mailer is free but allows only a few emails per hour from a generic sender.
Fine for testing. For a real launch, connect your own sender under **Authentication > SMTP Settings**.

## Testing with two "computers"
Use two different browsers (e.g. Chrome and Edge) or one normal and one private window, each signed in as a
different person. Use two real email inboxes you can open.
