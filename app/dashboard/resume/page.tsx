'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { supabase } from '@/lib/supabase';
import { Loader2, Download, Sparkles, Mail, Phone, MapPin, Linkedin, Github, Globe, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import ResumeLoading from '@/app/resume/loading';
import toast from 'react-hot-toast';

export default function ResumePage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    if (user) {
      fetchAllData();
    }
  }, [user]);

  const fetchAllData = async () => {
    try {
      const [profile, education, internships, courses, projects, hackathons, skills, achievements] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user!.id).maybeSingle(),
        supabase.from('education').select('*').eq('user_id', user!.id).order('start_date', { ascending: false }),
        supabase.from('internships').select('*').eq('user_id', user!.id).order('start_date', { ascending: false }),
        supabase.from('courses').select('*').eq('user_id', user!.id).order('completion_date', { ascending: false }),
        supabase.from('projects').select('*').eq('user_id', user!.id).order('start_date', { ascending: false }),
        supabase.from('hackathons').select('*').eq('user_id', user!.id).order('date', { ascending: false }),
        supabase.from('skills').select('*').eq('user_id', user!.id).order('category'),
        supabase.from('achievements').select('*').eq('user_id', user!.id).order('date', { ascending: false }),
      ]);

      setData({
        profile: profile.data,
        education: education.data || [],
        internships: internships.data || [],
        courses: courses.data || [],
        projects: projects.data || [],
        hackathons: hackathons.data || [],
        skills: skills.data || [],
        achievements: achievements.data || [],
      });
    } catch (error: any) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const generateAISummary = async () => {
    setGenerating(true);
    try {
      const response = await fetch('/api/generate-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile: data.profile,
          internships: data.internships,
          projects: data.projects,
          courses: data.courses,
          skills: data.skills,
        }),
      });

      if (!response.ok) throw new Error('Failed to generate summary');

      const result = await response.json();
      setData({ ...data, aiSummary: result.summary });
      toast.success('AI summary generated!');
    } catch (error: any) {
      toast.error('Failed to generate AI summary');
    } finally {
      setGenerating(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const groupedSkills = data?.skills.reduce((acc: any, skill: any) => {
    if (!acc[skill.category]) acc[skill.category] = [];
    acc[skill.category].push(skill);
    return acc;
  }, {});

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          {/* <Loader2 className="h-8 w-8 animate-spin text-blue-600" /> */}
          <ResumeLoading />
        </div>
      </DashboardLayout>
    );
  }

  if (!data?.profile) {
    return (
      <DashboardLayout>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-slate-600">Please complete your profile first</p>
          </CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between print:hidden">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Resume</h1>
            <p className="text-slate-600 mt-2">Preview and download your professional resume</p>
          </div>
          <div className="flex gap-3">
            <Button onClick={generateAISummary} disabled={generating} variant="outline">
              {generating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate AI Summary
                </>
              )}
            </Button>
            <Button onClick={handlePrint} className="bg-blue-600 hover:bg-blue-700">
              <Download className="mr-2 h-4 w-4" />
              Download PDF
            </Button>
          </div>
        </div>

        <Card className="max-w-4xl mx-auto bg-white shadow-lg print:shadow-none">
          <CardContent className="p-12 space-y-8">
            <div className="text-center border-b pb-6">
              <h1 className="text-4xl font-bold text-slate-900 mb-2">{data.profile.full_name}</h1>
              <div className="flex flex-wrap justify-center gap-4 text-sm text-slate-600 mt-4">
                {data.profile.email && (
                  <div className="flex items-center gap-1">
                    <Mail className="h-4 w-4" />
                    {data.profile.email}
                  </div>
                )}
                {data.profile.phone && (
                  <div className="flex items-center gap-1">
                    <Phone className="h-4 w-4" />
                    {data.profile.phone}
                  </div>
                )}
                {data.profile.location && (
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {data.profile.location}
                  </div>
                )}
              </div>
              <div className="flex flex-wrap justify-center gap-4 text-sm text-blue-600 mt-2">
                {data.profile.linkedin_url && (
                  <a href={data.profile.linkedin_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:underline">
                    <Linkedin className="h-4 w-4" />
                    LinkedIn
                  </a>
                )}
                {data.profile.github_url && (
                  <a href={data.profile.github_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:underline">
                    <Github className="h-4 w-4" />
                    GitHub
                  </a>
                )}
                {data.profile.portfolio_url && (
                  <a href={data.profile.portfolio_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:underline">
                    <Globe className="h-4 w-4" />
                    Portfolio
                  </a>
                )}
              </div>
            </div>

            {(data.aiSummary || data.profile.bio) && (
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-3">Professional Summary</h2>
                <p className="text-slate-700 leading-relaxed">{data.aiSummary || data.profile.bio}</p>
              </div>
            )}

            {data.education.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Education</h2>
                <div className="space-y-4">
                  {data.education.map((edu: any) => (
                    <div key={edu.id}>
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-slate-900">{edu.degree} in {edu.field_of_study}</h3>
                          <p className="text-slate-700">{edu.institution}</p>
                          {edu.gpa && <p className="text-slate-600 text-sm">GPA: {edu.gpa}</p>}
                        </div>
                        <p className="text-slate-600 text-sm">
                          {format(new Date(edu.start_date), 'MMM yyyy')} - {edu.end_date ? format(new Date(edu.end_date), 'MMM yyyy') : 'Present'}
                        </p>
                      </div>
                      {edu.description && <p className="text-slate-600 text-sm mt-2">{edu.description}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {data.internships.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Experience</h2>
                <div className="space-y-5">
                  {data.internships.map((int: any) => (
                    <div key={int.id}>
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-semibold text-slate-900">{int.position}</h3>
                          <p className="text-slate-700">{int.company}{int.location && ` - ${int.location}`}</p>
                        </div>
                        <p className="text-slate-600 text-sm">
                          {format(new Date(int.start_date), 'MMM yyyy')} - {int.end_date ? format(new Date(int.end_date), 'MMM yyyy') : 'Present'}
                        </p>
                      </div>
                      {int.description && <p className="text-slate-600 text-sm mb-2 whitespace-pre-line">{int.description}</p>}
                      {int.skills_used.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {int.skills_used.map((skill: string, idx: number) => (
                            <Badge key={idx} variant="secondary" className="text-xs">{skill}</Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {data.projects.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Projects</h2>
                <div className="space-y-4">
                  {data.projects.slice(0, 3).map((proj: any) => (
                    <div key={proj.id}>
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-semibold text-slate-900">{proj.title}</h3>
                        <p className="text-slate-600 text-sm">
                          {format(new Date(proj.start_date), 'MMM yyyy')} - {proj.end_date ? format(new Date(proj.end_date), 'MMM yyyy') : 'Ongoing'}
                        </p>
                      </div>
                      <p className="text-slate-600 text-sm mb-2">{proj.description}</p>
                      {proj.technologies.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {proj.technologies.map((tech: string, idx: number) => (
                            <Badge key={idx} variant="secondary" className="text-xs">{tech}</Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {data.skills.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Skills</h2>
                <div className="space-y-3">
                  {Object.entries(groupedSkills).map(([category, skills]: [string, any]) => (
                    <div key={category}>
                      <h3 className="font-semibold text-slate-900 text-sm mb-2">{category}</h3>
                      <div className="flex flex-wrap gap-2">
                        {skills.map((skill: any) => (
                          <Badge key={skill.id} variant="secondary">{skill.name}</Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {data.courses.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Certifications</h2>
                <div className="space-y-2">
                  {data.courses.slice(0, 5).map((course: any) => (
                    <div key={course.id} className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-slate-900">{course.title}</p>
                        <p className="text-slate-600 text-sm">{course.platform}</p>
                      </div>
                      <p className="text-slate-600 text-sm">{format(new Date(course.completion_date), 'MMM yyyy')}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {data.hackathons.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Hackathons & Competitions</h2>
                <div className="space-y-3">
                  {data.hackathons.map((hack: any) => (
                    <div key={hack.id}>
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-slate-900">{hack.name}</h3>
                          <p className="text-slate-700 text-sm">{hack.project_title}</p>
                          {hack.position && <Badge className="mt-1 text-xs">{hack.position}</Badge>}
                        </div>
                        <p className="text-slate-600 text-sm">{format(new Date(hack.date), 'MMM yyyy')}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {data.achievements.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Awards & Achievements</h2>
                <div className="space-y-2">
                  {data.achievements.map((ach: any) => (
                    <div key={ach.id} className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-slate-900">{ach.title}</p>
                        <p className="text-slate-600 text-sm">{ach.issuer}</p>
                      </div>
                      <p className="text-slate-600 text-sm">{format(new Date(ach.date), 'MMM yyyy')}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print\\:hidden {
            display: none !important;
          }
          aside {
            display: none !important;
          }
          main {
            margin: 0 !important;
            padding: 0 !important;
          }
          .max-w-4xl, .max-w-4xl * {
            visibility: visible;
          }
          .max-w-4xl {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
        }
      `}</style>
    </DashboardLayout>
  );
}
