'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/lib/supabase';
import { Briefcase, GraduationCap, Code, Trophy, Award, FileText, Loader2 } from 'lucide-react';

export default function Dashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState({
    internships: 0,
    courses: 0,
    projects: 0,
    hackathons: 0,
    skills: 0,
    resumes: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      fetchStats();
    }
  }, [user]);

  const fetchStats = async () => {
    try {
      const [internships, courses, projects, hackathons, skills, resumes] = await Promise.all([
        supabase.from('internships').select('id', { count: 'exact', head: true }).eq('user_id', user!.id),
        supabase.from('courses').select('id', { count: 'exact', head: true }).eq('user_id', user!.id),
        supabase.from('projects').select('id', { count: 'exact', head: true }).eq('user_id', user!.id),
        supabase.from('hackathons').select('id', { count: 'exact', head: true }).eq('user_id', user!.id),
        supabase.from('skills').select('id', { count: 'exact', head: true }).eq('user_id', user!.id),
        supabase.from('resumes').select('id', { count: 'exact', head: true }).eq('user_id', user!.id),
      ]);

      setStats({
        internships: internships.count || 0,
        courses: courses.count || 0,
        projects: projects.count || 0,
        hackathons: hackathons.count || 0,
        skills: skills.count || 0,
        resumes: resumes.count || 0,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-600 mt-2">Welcome back! Here`s your profile overview.</p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card className="border-slate-200 hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Internships</CardTitle>
                <Briefcase className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-900">{stats.internships}</div>
                <p className="text-xs text-slate-500 mt-1">Professional experiences</p>
              </CardContent>
            </Card>

            <Card className="border-slate-200 hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Courses</CardTitle>
                <GraduationCap className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-900">{stats.courses}</div>
                <p className="text-xs text-slate-500 mt-1">Certifications earned</p>
              </CardContent>
            </Card>

            <Card className="border-slate-200 hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Projects</CardTitle>
                <Code className="h-4 w-4 text-orange-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-900">{stats.projects}</div>
                <p className="text-xs text-slate-500 mt-1">Projects completed</p>
              </CardContent>
            </Card>

            <Card className="border-slate-200 hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Hackathons</CardTitle>
                <Trophy className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-900">{stats.hackathons}</div>
                <p className="text-xs text-slate-500 mt-1">Competitions participated</p>
              </CardContent>
            </Card>

            <Card className="border-slate-200 hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Skills</CardTitle>
                <Award className="h-4 w-4 text-purple-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-900">{stats.skills}</div>
                <p className="text-xs text-slate-500 mt-1">Skills mastered</p>
              </CardContent>
            </Card>

            <Card className="border-slate-200 hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Resumes</CardTitle>
                <FileText className="h-4 w-4 text-slate-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-900">{stats.resumes}</div>
                <p className="text-xs text-slate-500 mt-1">Generated resumes</p>
              </CardContent>
            </Card>
          </div>
        )}

        <Card className="border-slate-200 bg-gradient-to-r from-blue-50 to-slate-50">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-slate-600">Start building your professional profile:</p>
            <ul className="list-disc list-inside space-y-1 text-sm text-slate-700">
              <li>Add your internship experiences</li>
              <li>Log completed courses and certifications</li>
              <li>Showcase your projects with detailed descriptions</li>
              <li>Document your hackathon achievements</li>
              <li>List your skills and proficiency levels</li>
              <li>Generate your AI-powered resume</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
