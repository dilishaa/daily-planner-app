-- Supabase Schema for Daily Planner
-- Run this in your Supabase SQL Editor

-- Enable Row Level Security
ALTER DATABASE postgres SET "app.jwt_secret" TO 'your-jwt-secret';

-- ============================================
-- TASKS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS tasks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    date DATE NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('work', 'education', 'fitness', 'other')),
    text TEXT NOT NULL,
    completed BOOLEAN DEFAULT FALSE,
    position INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_tasks_user_date ON tasks(user_id, date);
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own tasks" ON tasks
    FOR ALL USING (auth.uid() = user_id);

-- ============================================
-- JOURNAL ENTRIES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS journal_entries (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    date DATE NOT NULL,
    entry_type TEXT NOT NULL CHECK (entry_type IN ('highlight', 'learning', 'grateful')),
    entry_number INTEGER NOT NULL CHECK (entry_number BETWEEN 1 AND 3),
    text TEXT DEFAULT '',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, date, entry_type, entry_number)
);

CREATE INDEX idx_journal_user_date ON journal_entries(user_id, date);
ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own journal" ON journal_entries
    FOR ALL USING (auth.uid() = user_id);

-- ============================================
-- GOALS TABLE (Daily Goals)
-- ============================================
CREATE TABLE IF NOT EXISTS goals (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    goal_type TEXT NOT NULL, -- 'career', 'health', 'finance', 'personal'
    goal_number INTEGER NOT NULL CHECK (goal_number BETWEEN 1 AND 2),
    text TEXT DEFAULT '',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, goal_type, goal_number)
);

ALTER TABLE goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own goals" ON goals
    FOR ALL USING (auth.uid() = user_id);

-- ============================================
-- YEARLY GOALS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS yearly_goals (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    year INTEGER NOT NULL,
    goals TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, year)
);

ALTER TABLE yearly_goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own yearly goals" ON yearly_goals
    FOR ALL USING (auth.uid() = user_id);

-- ============================================
-- ABSTRACT GOALS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS abstract_goals (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    text TEXT NOT NULL,
    position INTEGER DEFAULT 0,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE abstract_goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own abstract goals" ON abstract_goals
    FOR ALL USING (auth.uid() = user_id);

-- ============================================
-- BUY LIST TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS buy_list (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('essentials', 'wants', 'tech', 'books', 'wishlist')),
    text TEXT NOT NULL,
    price TEXT DEFAULT '',
    completed BOOLEAN DEFAULT FALSE,
    position INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_buy_user_category ON buy_list(user_id, category);
ALTER TABLE buy_list ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own buy list" ON buy_list
    FOR ALL USING (auth.uid() = user_id);

-- ============================================
-- PHOTOS TABLE (store URLs, actual files in Storage)
-- ============================================
CREATE TABLE IF NOT EXISTS photos (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    date DATE NOT NULL,
    storage_path TEXT NOT NULL,
    thumbnail_path TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_photos_user_date ON photos(user_id, date);
ALTER TABLE photos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own photos" ON photos
    FOR ALL USING (auth.uid() = user_id);

-- ============================================
-- STORAGE BUCKET FOR PHOTOS
-- ============================================
-- Run this separately in Supabase Dashboard > Storage
-- CREATE BUCKET 'photos' WITH (public = false);

-- Storage policies (run in SQL editor):
-- CREATE POLICY "Users can upload own photos"
-- ON storage.objects FOR INSERT
-- WITH CHECK (bucket_id = 'photos' AND auth.uid()::text = (storage.foldername(name))[1]);

-- CREATE POLICY "Users can view own photos"
-- ON storage.objects FOR SELECT
-- USING (bucket_id = 'photos' AND auth.uid()::text = (storage.foldername(name))[1]);

-- CREATE POLICY "Users can delete own photos"
-- ON storage.objects FOR DELETE
-- USING (bucket_id = 'photos' AND auth.uid()::text = (storage.foldername(name))[1]);

-- ============================================
-- UPDATED_AT TRIGGER
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tasks_updated_at BEFORE UPDATE ON tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER journal_updated_at BEFORE UPDATE ON journal_entries
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER goals_updated_at BEFORE UPDATE ON goals
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER yearly_goals_updated_at BEFORE UPDATE ON yearly_goals
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER abstract_goals_updated_at BEFORE UPDATE ON abstract_goals
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER buy_list_updated_at BEFORE UPDATE ON buy_list
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
