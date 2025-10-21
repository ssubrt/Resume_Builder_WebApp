/*
  # Resume Ecosystem Platform - Database Schema

  ## Overview
  Creates a comprehensive database schema for a connected resume ecosystem platform
  that integrates internships, courses, projects, hackathons, skills, and achievements.

  ## 1. New Tables

  ### `profiles`
  User profile information extending Supabase auth.users
  - `id` (uuid, primary key) - Links to auth.users
  - `email` (text) - User email
  - `full_name` (text) - Full name
  - `phone` (text) - Phone number
  - `location` (text) - City, Country
  - `bio` (text) - Professional bio
  - `linkedin_url` (text) - LinkedIn profile
  - `github_url` (text) - GitHub profile
  - `portfolio_url` (text) - Portfolio website
  - `created_at` (timestamptz) - Profile creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `education`
  Educational background
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key) - References profiles
  - `institution` (text) - School/University name
  - `degree` (text) - Degree type
  - `field_of_study` (text) - Major/field
  - `start_date` (date) - Start date
  - `end_date` (date) - End date (null if current)
  - `gpa` (text) - GPA/percentage
  - `description` (text) - Additional details
  - `created_at` (timestamptz)

  ### `internships`
  Internship experiences
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key)
  - `company` (text) - Company name
  - `position` (text) - Role/title
  - `location` (text) - Location
  - `start_date` (date) - Start date
  - `end_date` (date) - End date (null if current)
  - `description` (text) - Responsibilities and achievements
  - `skills_used` (text[]) - Array of skills
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `courses`
  Online courses and certifications
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key)
  - `title` (text) - Course title
  - `platform` (text) - Platform name (Coursera, Udemy, etc.)
  - `instructor` (text) - Instructor name
  - `completion_date` (date) - Completion date
  - `certificate_url` (text) - Certificate link
  - `skills_learned` (text[]) - Array of skills
  - `description` (text) - Course description
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `projects`
  Personal and professional projects
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key)
  - `title` (text) - Project title
  - `description` (text) - Detailed description
  - `technologies` (text[]) - Tech stack
  - `start_date` (date) - Start date
  - `end_date` (date) - End date (null if ongoing)
  - `github_url` (text) - GitHub repository
  - `demo_url` (text) - Live demo link
  - `image_url` (text) - Project screenshot
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `hackathons`
  Hackathon participations
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key)
  - `name` (text) - Hackathon name
  - `organizer` (text) - Organizing body
  - `date` (date) - Event date
  - `position` (text) - Award/position (Winner, Runner-up, etc.)
  - `project_title` (text) - Project name
  - `description` (text) - Project description
  - `technologies` (text[]) - Tech used
  - `team_size` (integer) - Number of team members
  - `certificate_url` (text) - Certificate link
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `skills`
  Skills and proficiency levels
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key)
  - `name` (text) - Skill name
  - `category` (text) - Category (Programming, Design, etc.)
  - `proficiency` (text) - Level (Beginner, Intermediate, Expert)
  - `verified` (boolean) - Verification status
  - `created_at` (timestamptz)

  ### `achievements`
  Awards and achievements
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key)
  - `title` (text) - Achievement title
  - `issuer` (text) - Issuing organization
  - `date` (date) - Date received
  - `description` (text) - Details
  - `certificate_url` (text) - Certificate link
  - `created_at` (timestamptz)

  ### `resumes`
  Generated resumes
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key)
  - `title` (text) - Resume title
  - `template` (text) - Template name
  - `ai_summary` (text) - AI-generated summary
  - `sections` (jsonb) - Selected sections configuration
  - `is_default` (boolean) - Default resume flag
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ## 2. Security

  - Enable Row Level Security (RLS) on all tables
  - Users can only access their own data
  - Policies for SELECT, INSERT, UPDATE, DELETE operations
  - Authenticated users only

  ## 3. Indexes

  - Foreign key indexes for performance
  - User_id indexes on all tables for fast lookups

  ## 4. Important Notes

  - All tables use UUID primary keys
  - Timestamps default to now()
  - Array fields for flexible data storage
  - JSONB for resume sections configuration
  - Cascading deletes for data integrity
*/

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  phone text,
  location text,
  bio text,
  linkedin_url text,
  github_url text,
  portfolio_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can delete own profile"
  ON profiles FOR DELETE
  TO authenticated
  USING (auth.uid() = id);

-- Education table
CREATE TABLE IF NOT EXISTS education (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  institution text NOT NULL,
  degree text NOT NULL,
  field_of_study text NOT NULL,
  start_date date NOT NULL,
  end_date date,
  gpa text,
  description text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE education ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own education"
  ON education FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own education"
  ON education FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own education"
  ON education FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own education"
  ON education FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_education_user_id ON education(user_id);

-- Internships table
CREATE TABLE IF NOT EXISTS internships (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  company text NOT NULL,
  position text NOT NULL,
  location text,
  start_date date NOT NULL,
  end_date date,
  description text,
  skills_used text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE internships ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own internships"
  ON internships FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own internships"
  ON internships FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own internships"
  ON internships FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own internships"
  ON internships FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_internships_user_id ON internships(user_id);

-- Courses table
CREATE TABLE IF NOT EXISTS courses (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  platform text NOT NULL,
  instructor text,
  completion_date date NOT NULL,
  certificate_url text,
  skills_learned text[] DEFAULT '{}',
  description text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE courses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own courses"
  ON courses FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own courses"
  ON courses FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own courses"
  ON courses FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own courses"
  ON courses FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_courses_user_id ON courses(user_id);

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  technologies text[] DEFAULT '{}',
  start_date date NOT NULL,
  end_date date,
  github_url text,
  demo_url text,
  image_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own projects"
  ON projects FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own projects"
  ON projects FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own projects"
  ON projects FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own projects"
  ON projects FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_projects_user_id ON projects(user_id);

-- Hackathons table
CREATE TABLE IF NOT EXISTS hackathons (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name text NOT NULL,
  organizer text NOT NULL,
  date date NOT NULL,
  position text,
  project_title text NOT NULL,
  description text,
  technologies text[] DEFAULT '{}',
  team_size integer DEFAULT 1,
  certificate_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE hackathons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own hackathons"
  ON hackathons FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own hackathons"
  ON hackathons FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own hackathons"
  ON hackathons FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own hackathons"
  ON hackathons FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_hackathons_user_id ON hackathons(user_id);

-- Skills table
CREATE TABLE IF NOT EXISTS skills (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name text NOT NULL,
  category text NOT NULL,
  proficiency text NOT NULL DEFAULT 'Intermediate',
  verified boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE skills ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own skills"
  ON skills FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own skills"
  ON skills FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own skills"
  ON skills FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own skills"
  ON skills FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_skills_user_id ON skills(user_id);

-- Achievements table
CREATE TABLE IF NOT EXISTS achievements (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  issuer text NOT NULL,
  date date NOT NULL,
  description text,
  certificate_url text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own achievements"
  ON achievements FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own achievements"
  ON achievements FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own achievements"
  ON achievements FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own achievements"
  ON achievements FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_achievements_user_id ON achievements(user_id);

-- Resumes table
CREATE TABLE IF NOT EXISTS resumes (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  template text DEFAULT 'modern',
  ai_summary text,
  sections jsonb DEFAULT '{"education": true, "internships": true, "projects": true, "courses": true, "hackathons": true, "skills": true, "achievements": true}'::jsonb,
  is_default boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE resumes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own resumes"
  ON resumes FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own resumes"
  ON resumes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own resumes"
  ON resumes FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own resumes"
  ON resumes FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_resumes_user_id ON resumes(user_id);