# Daily Planner Web App

A beautiful, full-featured daily planner with PWA support, user authentication, and cloud sync.

**Live Demo:** https://sites.mogra.xyz/0e57d83f/

## Features

✅ **PWA** - Install on mobile/desktop, works offline  
✅ **User Auth** - Email/password + Google sign-in  
✅ **Cloud Sync** - Data syncs across all devices  
✅ **Offline Support** - Changes queue and sync when back online  
✅ **Photo Uploads** - Store photos in Supabase Storage  

---

## 🚀 Setup Guide

### Step 1: Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Click **New Project**
3. Name it "daily-planner" (or anything you like)
4. Set a strong database password (save it somewhere)
5. Choose a region close to you
6. Wait for the project to be created (~2 minutes)

### Step 2: Set Up the Database

1. In your Supabase dashboard, go to **SQL Editor**
2. Click **New Query**
3. Copy the contents of `supabase-schema.sql` and paste it
4. Click **Run** (or Ctrl+Enter)
5. You should see "Success. No rows returned" for each statement

### Step 3: Set Up Storage (for Photos)

1. Go to **Storage** in the sidebar
2. Click **New Bucket**
3. Name it `photos`
4. **Uncheck** "Public bucket" (we want it private)
5. Click **Create Bucket**

6. Click on the `photos` bucket
7. Go to **Policies** tab
8. Add these policies:

**Upload Policy:**
```sql
CREATE POLICY "Users can upload own photos"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'photos' AND auth.uid()::text = (storage.foldername(name))[1]);
```

**View Policy:**
```sql
CREATE POLICY "Users can view own photos"
ON storage.objects FOR SELECT
USING (bucket_id = 'photos' AND auth.uid()::text = (storage.foldername(name))[1]);
```

**Delete Policy:**
```sql
CREATE POLICY "Users can delete own photos"
ON storage.objects FOR DELETE
USING (bucket_id = 'photos' AND auth.uid()::text = (storage.foldername(name))[1]);
```

### Step 4: Enable Google Auth (Optional)

1. Go to **Authentication** → **Providers**
2. Find **Google** and click to expand
3. Toggle it **ON**
4. You'll need to set up a Google OAuth app:
   - Go to [Google Cloud Console](https://console.cloud.google.com)
   - Create a new project or use existing
   - Enable Google+ API
   - Go to **Credentials** → **Create Credentials** → **OAuth Client ID**
   - Application type: Web application
   - Add your Supabase callback URL (shown in Supabase)
   - Copy Client ID and Client Secret back to Supabase

### Step 5: Get Your API Keys

1. Go to **Settings** → **API** in Supabase
2. Copy these values:
   - **Project URL** (looks like `https://xxxxx.supabase.co`)
   - **anon public** key (the long string)

### Step 6: Configure the App

Edit `js/config.js` and replace the placeholder values:

```javascript
const SUPABASE_URL = 'https://your-project-id.supabase.co';
const SUPABASE_ANON_KEY = 'your-anon-key-here';
```

### Step 7: Deploy

You can deploy to:

**Option A: Static Hosting (Netlify, Vercel, GitHub Pages)**
- Just upload all the files
- No server required

**Option B: Supabase Hosting (Free)**
1. Install Supabase CLI: `npm install -g supabase`
2. Link project: `supabase link --project-ref your-project-id`
3. Deploy: `supabase deploy`

**Option C: Fly.io**
1. Create a simple Node server
2. Deploy with `fly deploy`

---

## 📁 Project Structure

```
daily-planner-app/
├── index.html          # Main app (all-in-one HTML)
├── manifest.json       # PWA manifest
├── service-worker.js   # Offline support
├── supabase-schema.sql # Database schema
├── assets/
│   ├── icon-192.png    # App icon
│   └── icon-512.png    # Large app icon
└── js/
    ├── config.js       # Supabase credentials
    ├── auth.js         # Authentication module
    ├── database.js     # Database operations
    └── sync.js         # Offline sync manager
```

---

## 🔐 Security Notes

- Row Level Security (RLS) is enabled on all tables
- Users can only access their own data
- Photos are stored in private buckets
- The `anon` key is safe to expose (it's meant to be public)
- All sensitive operations are protected by RLS policies

---

## 📱 PWA Installation

**On Mobile (iOS/Android):**
1. Open the app in browser
2. Tap "Add to Home Screen" (or Share → Add to Home Screen)

**On Desktop (Chrome):**
1. Click the install icon in the address bar
2. Click "Install"

---

## 🔄 How Sync Works

1. **Online:** Changes save to Supabase immediately + localStorage
2. **Offline:** Changes save to localStorage + queue for sync
3. **Back Online:** Queued changes automatically sync to server
4. **Conflict Resolution:** Last-write-wins (server timestamp)

---

## 🐛 Troubleshooting

**"Invalid API key"**
- Check that you copied the full anon key
- Make sure there are no extra spaces

**"User not found"**
- The email might not be confirmed
- Check Supabase Auth → Users

**Photos not uploading**
- Check Storage bucket exists and is named `photos`
- Verify storage policies are set correctly

**Sync not working**
- Check browser console for errors
- Verify RLS policies are in place

---

## 📄 License

MIT - Use it however you want!
