-- ============================================================
-- CalSnap AI — Full Database Schema
-- Run this in: Supabase → SQL Editor → New Query → Run
-- ============================================================

-- Auto-update timestamp helper
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- PROFILES (extends auth.users)
-- ============================================================
CREATE TABLE IF NOT EXISTS profiles (
  id                   UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name            TEXT NOT NULL DEFAULT '',
  avatar_url           TEXT,
  age                  INT CHECK (age > 0 AND age < 120),
  gender               TEXT CHECK (gender IN ('male', 'female', 'other')),
  weight_kg            DECIMAL(5,2) CHECK (weight_kg > 0),
  height_cm            DECIMAL(5,2) CHECK (height_cm > 0),
  activity_level       TEXT CHECK (activity_level IN ('sedentary','light','moderate','active','very_active')) DEFAULT 'moderate',
  goal                 TEXT CHECK (goal IN ('lose','maintain','gain')) DEFAULT 'maintain',
  daily_calorie_goal   INT,
  daily_protein_goal_g INT,
  daily_carbs_goal_g   INT,
  daily_fat_goal_g     INT,
  halal_mode           BOOLEAN DEFAULT TRUE,
  timezone             TEXT DEFAULT 'Asia/Kolkata',
  onboarding_done      BOOLEAN DEFAULT FALSE,
  created_at           TIMESTAMPTZ DEFAULT NOW(),
  updated_at           TIMESTAMPTZ DEFAULT NOW()
);

CREATE OR REPLACE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- FOOD CATEGORIES
-- ============================================================
CREATE TABLE IF NOT EXISTS food_categories (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT NOT NULL UNIQUE,
  slug       TEXT NOT NULL UNIQUE,
  emoji      TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO food_categories (name, slug, emoji) VALUES
  ('Indian',          'indian',          '🇮🇳'),
  ('Middle Eastern',  'middle-eastern',  '🧆'),
  ('Protein',         'protein',         '💪'),
  ('Grains',          'grains',          '🌾'),
  ('Fruits',          'fruits',          '🍎'),
  ('Vegetables',      'vegetables',      '🥦'),
  ('Dairy',           'dairy',           '🥛'),
  ('Supplements',     'supplements',     '💊'),
  ('Beverages',       'beverages',       '☕'),
  ('Snacks',          'snacks',          '🍿'),
  ('Fast Food',       'fast-food',       '🍔'),
  ('Sweets',          'sweets',          '🍮')
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- FOODS (master database)
-- ============================================================
CREATE TABLE IF NOT EXISTS foods (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name              TEXT NOT NULL,
  name_local        TEXT,
  category_id       UUID REFERENCES food_categories(id),
  calories_per_100g DECIMAL(7,2) NOT NULL,
  protein_g         DECIMAL(7,2) DEFAULT 0,
  carbs_g           DECIMAL(7,2) DEFAULT 0,
  fat_g             DECIMAL(7,2) DEFAULT 0,
  fiber_g           DECIMAL(7,2) DEFAULT 0,
  sugar_g           DECIMAL(7,2) DEFAULT 0,
  sodium_mg         DECIMAL(7,2) DEFAULT 0,
  is_halal          BOOLEAN,
  serving_sizes     JSONB DEFAULT '[]',
  aliases           TEXT[] DEFAULT '{}',
  barcode           TEXT,
  image_url         TEXT,
  source            TEXT DEFAULT 'manual',
  is_verified       BOOLEAN DEFAULT FALSE,
  created_by        UUID REFERENCES auth.users(id),
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS foods_search_idx ON foods
  USING GIN (to_tsvector('english', name || ' ' || COALESCE(name_local, '') || ' ' || array_to_string(aliases, ' ')));
CREATE INDEX IF NOT EXISTS foods_halal_idx ON foods (is_halal);
CREATE INDEX IF NOT EXISTS foods_category_idx ON foods (category_id);

CREATE OR REPLACE TRIGGER foods_updated_at
  BEFORE UPDATE ON foods
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- MEAL LOGS
-- ============================================================
CREATE TABLE IF NOT EXISTS meal_logs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  meal_type       TEXT NOT NULL CHECK (meal_type IN ('breakfast','lunch','dinner','snack','other')),
  logged_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  log_date        DATE NOT NULL DEFAULT CURRENT_DATE,
  total_calories  DECIMAL(8,2) DEFAULT 0,
  total_protein_g DECIMAL(8,2) DEFAULT 0,
  total_carbs_g   DECIMAL(8,2) DEFAULT 0,
  total_fat_g     DECIMAL(8,2) DEFAULT 0,
  photo_url       TEXT,
  log_method      TEXT DEFAULT 'manual' CHECK (log_method IN ('photo','manual','voice','barcode')),
  notes           TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS meal_logs_user_date_idx ON meal_logs (user_id, log_date DESC);

CREATE OR REPLACE TRIGGER meal_logs_updated_at
  BEFORE UPDATE ON meal_logs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- MEAL LOG ITEMS
-- ============================================================
CREATE TABLE IF NOT EXISTS meal_log_items (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meal_log_id   UUID NOT NULL REFERENCES meal_logs(id) ON DELETE CASCADE,
  food_id       UUID REFERENCES foods(id),
  food_name     TEXT NOT NULL,
  portion_label TEXT,
  quantity_g    DECIMAL(8,2) NOT NULL DEFAULT 100,
  calories      DECIMAL(8,2) NOT NULL,
  protein_g     DECIMAL(8,2) DEFAULT 0,
  carbs_g       DECIMAL(8,2) DEFAULT 0,
  fat_g         DECIMAL(8,2) DEFAULT 0,
  is_halal      BOOLEAN,
  ai_confidence DECIMAL(4,3),
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS meal_log_items_log_idx ON meal_log_items (meal_log_id);

-- Auto-sync meal_log totals when items change
CREATE OR REPLACE FUNCTION sync_meal_log_totals()
RETURNS TRIGGER AS $$
DECLARE v_log_id UUID;
BEGIN
  v_log_id := COALESCE(NEW.meal_log_id, OLD.meal_log_id);
  UPDATE meal_logs SET
    total_calories  = (SELECT COALESCE(SUM(calories),  0) FROM meal_log_items WHERE meal_log_id = v_log_id),
    total_protein_g = (SELECT COALESCE(SUM(protein_g), 0) FROM meal_log_items WHERE meal_log_id = v_log_id),
    total_carbs_g   = (SELECT COALESCE(SUM(carbs_g),   0) FROM meal_log_items WHERE meal_log_id = v_log_id),
    total_fat_g     = (SELECT COALESCE(SUM(fat_g),     0) FROM meal_log_items WHERE meal_log_id = v_log_id)
  WHERE id = v_log_id;
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER sync_totals_on_item_change
  AFTER INSERT OR UPDATE OR DELETE ON meal_log_items
  FOR EACH ROW EXECUTE FUNCTION sync_meal_log_totals();

-- ============================================================
-- WATER LOGS
-- ============================================================
CREATE TABLE IF NOT EXISTS water_logs (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  log_date   DATE NOT NULL DEFAULT CURRENT_DATE,
  amount_ml  INT NOT NULL DEFAULT 250,
  logged_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS water_logs_user_date_idx ON water_logs (user_id, log_date DESC);

-- ============================================================
-- WORKOUT LOGS
-- ============================================================
CREATE TABLE IF NOT EXISTS workout_logs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,
  duration_min    INT NOT NULL,
  calories_burned INT NOT NULL,
  log_date        DATE NOT NULL DEFAULT CURRENT_DATE,
  logged_at       TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS workout_logs_user_date_idx ON workout_logs (user_id, log_date DESC);

-- ============================================================
-- AI RECOGNITIONS (audit log)
-- ============================================================
CREATE TABLE IF NOT EXISTS ai_recognitions (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  image_url        TEXT,
  recognized_items JSONB,
  was_accepted     BOOLEAN,
  meal_log_id      UUID REFERENCES meal_logs(id),
  model_used       TEXT,
  tokens_used      INT,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- DAILY NUTRITION SUMMARY VIEW
-- ============================================================
CREATE OR REPLACE VIEW daily_nutrition_summary AS
SELECT
  ml.user_id,
  ml.log_date,
  SUM(ml.total_calories)  AS total_calories,
  SUM(ml.total_protein_g) AS total_protein_g,
  SUM(ml.total_carbs_g)   AS total_carbs_g,
  SUM(ml.total_fat_g)     AS total_fat_g,
  COUNT(ml.id)            AS meal_count
FROM meal_logs ml
GROUP BY ml.user_id, ml.log_date;

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE profiles        ENABLE ROW LEVEL SECURITY;
ALTER TABLE meal_logs       ENABLE ROW LEVEL SECURITY;
ALTER TABLE meal_log_items  ENABLE ROW LEVEL SECURITY;
ALTER TABLE water_logs      ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_logs    ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_recognitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE foods           ENABLE ROW LEVEL SECURITY;

-- Profiles
DROP POLICY IF EXISTS "Users own their profile" ON profiles;
CREATE POLICY "Users own their profile" ON profiles FOR ALL USING (auth.uid() = id);

-- Meal logs
DROP POLICY IF EXISTS "Users own their meal logs" ON meal_logs;
CREATE POLICY "Users own their meal logs" ON meal_logs FOR ALL USING (auth.uid() = user_id);

-- Meal log items (scoped through meal_logs)
DROP POLICY IF EXISTS "Users own their meal items" ON meal_log_items;
CREATE POLICY "Users own their meal items" ON meal_log_items FOR ALL
  USING (meal_log_id IN (SELECT id FROM meal_logs WHERE user_id = auth.uid()));

-- Water logs
DROP POLICY IF EXISTS "Users own their water logs" ON water_logs;
CREATE POLICY "Users own their water logs" ON water_logs FOR ALL USING (auth.uid() = user_id);

-- Workout logs
DROP POLICY IF EXISTS "Users own their workout logs" ON workout_logs;
CREATE POLICY "Users own their workout logs" ON workout_logs FOR ALL USING (auth.uid() = user_id);

-- AI recognitions
DROP POLICY IF EXISTS "Users own their recognitions" ON ai_recognitions;
CREATE POLICY "Users own their recognitions" ON ai_recognitions FOR ALL USING (auth.uid() = user_id);

-- Foods: public read, authenticated write
DROP POLICY IF EXISTS "Anyone can read foods" ON foods;
CREATE POLICY "Anyone can read foods" ON foods FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "Auth users can add foods" ON foods;
CREATE POLICY "Auth users can add foods" ON foods FOR INSERT WITH CHECK (auth.role() = 'authenticated');
