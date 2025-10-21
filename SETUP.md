# Resume Ecosystem Platform - Setup Guide

## Getting Started

This is a comprehensive resume building platform that integrates internships, courses, projects, hackathons, skills, and generates AI-powered professional resumes.

## Features

- **Authentication**: Email/password signup and login with Supabase
- **Profile Management**: Complete profile with contact details and social links
- **Experience Tracking**:
  - Internships with skills and descriptions
  - Online courses and certifications
  - Personal and professional projects
  - Hackathon participations and awards
  - Skills categorized by proficiency
  - Achievements and awards
- **AI Resume Generation**: Generate professional summaries using Hugging Face AI
- **Resume Export**: Print/PDF export functionality

## Database Setup

The database is already configured with Supabase. The schema includes:
- profiles
- education
- internships
- courses
- projects
- hackathons
- skills
- achievements
- resumes

All tables have Row Level Security (RLS) enabled to protect user data.

## Hugging Face API Setup (Optional)

The AI summary generation feature works with or without an API key:

### Without API Key
The system uses intelligent fallback summaries that are generated based on your profile data. This works perfectly fine for most use cases.

### With Hugging Face API Key (Enhanced AI)

1. **Create a Hugging Face Account**
   - Go to [https://huggingface.co/join](https://huggingface.co/join)
   - Sign up for a free account

2. **Generate an API Token**
   - Visit [https://huggingface.co/settings/tokens](https://huggingface.co/settings/tokens)
   - Click "New token"
   - Give it a name (e.g., "Resume App")
   - Select "Read" access (free tier)
   - Copy the token (starts with `hf_...`)

3. **Add to Environment Variables**
   - Open the `.env` file in your project
   - Replace `hf_your_api_key_here` with your actual token:
     ```
     HUGGINGFACE_API_KEY=hf_your_actual_token_here
     ```

4. **Note**: The first time you use the AI feature, Hugging Face may need to load the model, which can take 10-20 seconds. Subsequent requests will be faster.

## Running the Application

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

## User Flow

1. **Sign Up / Sign In**: Create an account or sign in
2. **Complete Profile**: Add your personal information
3. **Add Experiences**:
   - Add internships, projects, courses
   - Document hackathon participations
   - List your skills and achievements
4. **Generate Resume**:
   - Click "Generate AI Summary" for an intelligent professional summary
   - Download/print your resume as PDF

## Features Implemented

### Loading States
All forms have proper loading states to prevent multiple submissions:
- Submit buttons show loading spinners
- Delete buttons show loading indicators
- Buttons are disabled during operations

### Error Handling
- Graceful fallbacks for API failures
- User-friendly error messages
- Data validation on forms

### Security
- Row Level Security on all database tables
- Authenticated routes
- Protected API endpoints
- No sensitive data exposure

## Technologies Used

- **Frontend**: Next.js 13, React, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **Database**: PostgreSQL (via Supabase)
- **Authentication**: Supabase Auth
- **AI**: Hugging Face Inference API
- **Deployment Ready**: Static generation + API routes

## Notes

- The AI summary feature works even without an API key using intelligent fallbacks
- All user data is private and secured with Row Level Security
- Resume export uses browser's print functionality for PDF generation
- The platform is fully responsive and works on all devices
