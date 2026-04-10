[README.md](https://github.com/user-attachments/files/26634120/README.md)
# Card Tracker

Track 0% credit card promotions, purchase windows, and repayment accounts.

## Stack

- **React** + Vite (frontend)
- **Supabase** (auth + database with Row Level Security)
- **Vercel** (hosting — free tier)

---

## Local development

```bash
npm install
npm run dev
```

---

## Deploy to Vercel (5 mins)

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "initial commit"
# create a new repo on github.com, then:
git remote add origin https://github.com/YOUR_USERNAME/card-tracker.git
git push -u origin main
```

### 2. Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click **Add New Project** → import your `card-tracker` repo
3. Under **Environment Variables**, add:
   - `VITE_SUPABASE_URL` = `https://bwswytsdjameypnodfap.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = (your anon key from Supabase dashboard)
4. Click **Deploy**

Vercel will give you a URL like `https://card-tracker-xyz.vercel.app`.

---

## Enable Google OAuth

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a new project (or use an existing one)
3. Go to **APIs & Services → Credentials → Create Credentials → OAuth Client ID**
4. Set Application type to **Web application**
5. Under **Authorised redirect URIs**, add:
   ```
   https://bwswytsdjameypnodfap.supabase.co/auth/v1/callback
   ```
6. Copy the **Client ID** and **Client Secret**
7. In your Supabase dashboard → **Authentication → Providers → Google**
8. Paste the Client ID and Client Secret, and enable it
9. Also add your Vercel URL to Supabase → **Authentication → URL Configuration → Redirect URLs**:
   ```
   https://your-app.vercel.app
   ```

---

## Security notes

- All card data is protected by **Row Level Security (RLS)** in Postgres
- Every query enforces `auth.uid() = user_id` — users can only ever see their own data
- Passwords are never stored — Supabase handles auth with bcrypt hashing
- The anon key in `.env` is safe to expose publicly — it has no elevated permissions
