import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  location?: string;
  bio?: string;
  linkedin_url?: string;
  github_url?: string;
  portfolio_url?: string;
  created_at: string;
  updated_at: string;
};

export type Education = {
  id: string;
  user_id: string;
  institution: string;
  degree: string;
  field_of_study: string;
  start_date: string;
  end_date?: string;
  gpa?: string;
  description?: string;
  created_at: string;
};

export type Internship = {
  id: string;
  user_id: string;
  company: string;
  position: string;
  location?: string;
  start_date: string;
  end_date?: string;
  description?: string;
  skills_used: string[];
  created_at: string;
  updated_at: string;
};

export type Course = {
  id: string;
  user_id: string;
  title: string;
  platform: string;
  instructor?: string;
  completion_date: string;
  certificate_url?: string;
  skills_learned: string[];
  description?: string;
  created_at: string;
  updated_at: string;
};

export type Project = {
  id: string;
  user_id: string;
  title: string;
  description: string;
  technologies: string[];
  start_date: string;
  end_date?: string;
  github_url?: string;
  demo_url?: string;
  image_url?: string;
  created_at: string;
  updated_at: string;
};

export type Hackathon = {
  id: string;
  user_id: string;
  name: string;
  organizer: string;
  date: string;
  position?: string;
  project_title: string;
  description?: string;
  technologies: string[];
  team_size: number;
  certificate_url?: string;
  created_at: string;
  updated_at: string;
};

export type Skill = {
  id: string;
  user_id: string;
  name: string;
  category: string;
  proficiency: string;
  verified: boolean;
  created_at: string;
};

export type Achievement = {
  id: string;
  user_id: string;
  title: string;
  issuer: string;
  date: string;
  description?: string;
  certificate_url?: string;
  created_at: string;
};

export type Resume = {
  id: string;
  user_id: string;
  title: string;
  template: string;
  ai_summary?: string;
  sections: {
    education: boolean;
    internships: boolean;
    projects: boolean;
    courses: boolean;
    hackathons: boolean;
    skills: boolean;
    achievements: boolean;
  };
  is_default: boolean;
  created_at: string;
  updated_at: string;
};
