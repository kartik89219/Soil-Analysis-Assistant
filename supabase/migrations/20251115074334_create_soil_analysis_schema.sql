/*
  # Soil Analysis Website Schema

  ## Overview
  This migration creates the complete database schema for a soil report analysis website
  with multi-language support and ChatGPT API integration.

  ## Tables Created

  ### 1. profiles
  - Stores extended user profile information
  - Links to auth.users via user_id
  - Stores preferred language and contact details

  ### 2. soil_reports
  - Stores uploaded soil testing reports
  - Contains file URLs and metadata
  - Links to user who uploaded

  ### 3. report_analyses
  - Stores complete ChatGPT API analysis results
  - Contains extracted values, status, and recommendations
  - Stores analysis in JSON format for flexibility

  ### 4. fertilizer_plans
  - Stores crop-specific fertilizer recommendations
  - Contains detailed application timing and quantities
  - Links to specific report analysis

  ### 5. crops
  - Master list of supported crops
  - Contains default NPK requirements per crop

  ## Security
  - RLS enabled on all tables
  - Users can only access their own data
  - Authenticated access required for all operations
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  full_name text NOT NULL,
  phone text,
  preferred_language text DEFAULT 'English' CHECK (preferred_language IN ('English', 'Marathi', 'Hindi')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create soil_reports table
CREATE TABLE IF NOT EXISTS soil_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  file_name text NOT NULL,
  file_url text,
  file_type text NOT NULL,
  farm_name text,
  location text,
  area_hectares numeric(10, 2),
  upload_date timestamptz DEFAULT now(),
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'analyzing', 'completed', 'failed')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE soil_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own reports"
  ON soil_reports FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own reports"
  ON soil_reports FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own reports"
  ON soil_reports FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own reports"
  ON soil_reports FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create report_analyses table
CREATE TABLE IF NOT EXISTS report_analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id uuid REFERENCES soil_reports(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  language text NOT NULL CHECK (language IN ('English', 'Marathi', 'Hindi')),
  parsed_values jsonb NOT NULL DEFAULT '{}',
  status_table jsonb NOT NULL DEFAULT '[]',
  issues_and_solutions jsonb NOT NULL DEFAULT '[]',
  summary_text text,
  assumptions jsonb DEFAULT '[]',
  confidence text DEFAULT 'medium' CHECK (confidence IN ('high', 'medium', 'low')),
  analysis_date timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE report_analyses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own analyses"
  ON report_analyses FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own analyses"
  ON report_analyses FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create fertilizer_plans table
CREATE TABLE IF NOT EXISTS fertilizer_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  analysis_id uuid REFERENCES report_analyses(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  crop_name text NOT NULL,
  language text NOT NULL CHECK (language IN ('English', 'Marathi', 'Hindi')),
  npk_requirements jsonb NOT NULL DEFAULT '{}',
  fertilizer_products jsonb NOT NULL DEFAULT '[]',
  application_schedule jsonb NOT NULL DEFAULT '[]',
  expected_yield text,
  profit_tips jsonb DEFAULT '[]',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE fertilizer_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own fertilizer plans"
  ON fertilizer_plans FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own fertilizer plans"
  ON fertilizer_plans FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own fertilizer plans"
  ON fertilizer_plans FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own fertilizer plans"
  ON fertilizer_plans FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create crops reference table
CREATE TABLE IF NOT EXISTS crops (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name_english text NOT NULL,
  name_marathi text,
  name_hindi text,
  category text NOT NULL,
  default_n numeric(10, 2),
  default_p numeric(10, 2),
  default_k numeric(10, 2),
  growing_season text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE crops ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view crops"
  ON crops FOR SELECT
  TO authenticated
  USING (true);

-- Insert common crops
INSERT INTO crops (name_english, name_marathi, name_hindi, category, default_n, default_p, default_k, growing_season) VALUES
  ('Rice', 'तांदूळ', 'चावल', 'Cereal', 120, 60, 40, 'Kharif'),
  ('Wheat', 'गहू', 'गेहूं', 'Cereal', 120, 60, 40, 'Rabi'),
  ('Cotton', 'कापूस', 'कपास', 'Cash Crop', 120, 60, 60, 'Kharif'),
  ('Sugarcane', 'ऊस', 'गन्ना', 'Cash Crop', 250, 115, 115, 'Annual'),
  ('Soybean', 'सोयाबीन', 'सोयाबीन', 'Oilseed', 30, 60, 40, 'Kharif'),
  ('Groundnut', 'शेंगदाणा', 'मूंगफली', 'Oilseed', 25, 50, 75, 'Kharif/Rabi'),
  ('Tomato', 'टोमॅटो', 'टमाटर', 'Vegetable', 150, 75, 75, 'All Season'),
  ('Potato', 'बटाटा', 'आलू', 'Vegetable', 150, 100, 100, 'Rabi'),
  ('Onion', 'कांदा', 'प्याज', 'Vegetable', 100, 50, 100, 'Rabi'),
  ('Maize', 'मका', 'मक्का', 'Cereal', 120, 60, 40, 'Kharif/Rabi')
ON CONFLICT DO NOTHING;

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_soil_reports_user_id ON soil_reports(user_id);
CREATE INDEX IF NOT EXISTS idx_soil_reports_status ON soil_reports(status);
CREATE INDEX IF NOT EXISTS idx_report_analyses_report_id ON report_analyses(report_id);
CREATE INDEX IF NOT EXISTS idx_report_analyses_user_id ON report_analyses(user_id);
CREATE INDEX IF NOT EXISTS idx_fertilizer_plans_analysis_id ON fertilizer_plans(analysis_id);
CREATE INDEX IF NOT EXISTS idx_fertilizer_plans_user_id ON fertilizer_plans(user_id);