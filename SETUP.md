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
   (If you ran an older copy and see "permission denied for table ...", run `supabase/grants.sql` the same way.)

## 3. Tell Supabase your site address (one time, covers invite emails too)
**Authentication > URL Configuration**:
- **Site URL:** `https://tommymalvar.github.io/Nutrition_Showdown/`
- **Redirect URLs:** add `https://tommymalvar.github.io/Nutrition_Showdown/**`

(Only for testing on your own computer, also add `http://localhost:5173/**`.)

## 4. Give the site its two keys
In Supabase: **Project Settings > API**. Copy the **Project URL** and the **anon public** key
(never the `service_role` key).

- **For the live site:** on your repo page click **Settings** (top row) > **Secrets and variables** (left menu)
  > **Actions** > **New repository secret**. Add two secrets, spelled exactly like this:
  - `VITE_SUPABASE_URL` = the Project URL (`https://<project-id>.supabase.co`)
  - `VITE_SUPABASE_ANON_KEY` = the `sb_publishable_...` key
  
  Then rebuild the site so it picks them up (this is a different tab from Settings):
  1. On the repo page click the **Actions** tab (top row, between Pull requests and Projects).
  2. In the left list click **Deploy to GitHub Pages**.
  3. Click the grey **Run workflow** dropdown on the right, then the green **Run workflow** button.
  4. Wait about a minute until the run shows a green check. Your site is live at
     `https://tommymalvar.github.io/Nutrition_Showdown/`.
  
  (Any new push to `main` also redeploys automatically.)
- **For testing on your computer:** copy `.env.example` to `.env.local`, paste the same two values,
  and restart `npm run dev`.

## 5. Make the invite email read like an invite (optional)
**Authentication > Emails > Magic Link** template: change the subject and text to something like
"You're invited to a Nutrition Showdown 1v1. Click to join." Keep the `{{ .ConfirmationURL }}` link.

## Email limits (and how to raise them)
Supabase's built-in mailer is free but allows only a few emails per hour from a generic sender.
To lift that, connect your own Gmail for sending (about 10 minutes, no code changes):
1. Use a dedicated Gmail account (invites will appear to come from it).
2. Google Account > Security: turn on **2-Step Verification**, then search **App passwords**, create one
   called "Supabase", and copy the 16-character code. Keep it private. Paste it only into Supabase.
3. Supabase **Authentication > Emails > SMTP Settings** > **Enable custom SMTP**:
   - Sender email: the Gmail address. Sender name: Nutrition Showdown
   - Host `smtp.gmail.com`, Port `465`, Username: the Gmail address, Password: the app password
4. **Authentication > Rate Limits**: raise "emails sent per hour" (e.g. 100).
Gmail allows roughly 500 emails a day. New senders may land in spam at first. For a custom sender like
`invites@yourdomain.com` or higher volume, use Resend instead (needs a domain you own).

## Testing with two "computers"
Open the live site in two different browsers (e.g. Chrome and Edge), each signed in as a different person,
using two real email inboxes you can open.
