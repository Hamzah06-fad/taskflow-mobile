# TaskFlow Mobile

TaskFlow is an Expo app for managing tasks, categories, and your profile. It runs on Android, iOS, and the web.

## Run locally

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from your Supabase project.
3. Start the app with `npx expo start`.

If setting up a new Supabase project, run [`supabase/schema.sql`](./supabase/schema.sql) in its SQL Editor.

## Publish the web app to GitHub Pages

The Pages URL for this repository is <https://hamzah06-fad.github.io/taskflow-mobile/>.

1. In GitHub, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.
2. Open **Settings → Secrets and variables → Actions** and add these repository secrets:
   - `EXPO_PUBLIC_SUPABASE_URL`: the Project URL from Supabase.
   - `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: the publishable key from Supabase (the legacy `anon` key is also supported). Never use a `service_role` or secret key in this app.
3. Push to the `main` branch, or run the **Deploy web app** workflow from the repository's **Actions** tab. GitHub Actions builds the Expo web export and publishes it to Pages.
4. If email confirmation or password reset is enabled, set the Supabase Auth **Site URL** to `https://hamzah06-fad.github.io/taskflow-mobile/` and allow that URL in its redirect URL settings.

The Supabase URL and publishable key are included in the public web bundle, as required for a client-side app. Protect data with Supabase Row Level Security; do not put secret/service-role keys in GitHub Actions variables or the app.
