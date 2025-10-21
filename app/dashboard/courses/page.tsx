'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase, Course } from '@/lib/supabase';
import toast  from 'react-hot-toast';
import { Plus, Edit2, Trash2, Loader2, GraduationCap, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';

export default function CoursesPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Course | null>(null);
  const [skillsInput, setSkillsInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchCourses();
    }
  }, [user]);

  const fetchCourses = async () => {
    try {
      const { data, error } = await supabase
        .from('courses')
        .select('*')
        .eq('user_id', user!.id)
        .order('completion_date', { ascending: false });

      if (error) throw error;
      setCourses(data || []);
    } catch (error: any) {
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    const formData = new FormData(e.currentTarget);

    const data = {
      user_id: user!.id,
      title: formData.get('title') as string,
      platform: formData.get('platform') as string,
      instructor: formData.get('instructor') as string,
      completion_date: formData.get('completion_date') as string,
      certificate_url: formData.get('certificate_url') as string,
      description: formData.get('description') as string,
      skills_learned: skillsInput.split(',').map(s => s.trim()).filter(Boolean),
      updated_at: new Date().toISOString(),
    };

    try {
      if (editingItem) {
        const { error } = await supabase
          .from('courses')
          .update(data)
          .eq('id', editingItem.id);
        if (error) throw error;
        toast.success('Course updated successfully!');
      } else {
        const { error } = await supabase.from('courses').insert([data]);
        if (error) throw error;
        toast.success('Course added successfully!');
      }
      setDialogOpen(false);
      setEditingItem(null);
      setSkillsInput('');
      fetchCourses();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save course');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this course?')) return;
    if (deleting) return;
    setDeleting(id);

    try {
      const { error } = await supabase.from('courses').delete().eq('id', id);
      if (error) throw error;
      toast.success('Course deleted successfully!');
      fetchCourses();
    } catch (error: any) {
      toast.error('Failed to delete course');
    } finally {
      setDeleting(null);
    }
  };

  const openDialog = (item?: Course) => {
    if (item) {
      setEditingItem(item);
      setSkillsInput(item.skills_learned.join(', '));
    } else {
      setEditingItem(null);
      setSkillsInput('');
    }
    setDialogOpen(true);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Courses & Certifications</h1>
            <p className="text-slate-600 mt-2">Track your online learning achievements</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => openDialog()} className="bg-green-600 hover:bg-green-700">
                <Plus className="mr-2 h-4 w-4" />
                Add Course
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingItem ? 'Edit' : 'Add'} Course</DialogTitle>
                <DialogDescription>Add details about your course or certification</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Course Title</Label>
                  <Input id="title" name="title" defaultValue={editingItem?.title} required />
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="platform">Platform</Label>
                    <Input id="platform" name="platform" defaultValue={editingItem?.platform} placeholder="Coursera, Udemy, etc." required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="instructor">Instructor</Label>
                    <Input id="instructor" name="instructor" defaultValue={editingItem?.instructor} />
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="completion_date">Completion Date</Label>
                    <Input id="completion_date" name="completion_date" type="date" defaultValue={editingItem?.completion_date} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="certificate_url">Certificate URL</Label>
                    <Input id="certificate_url" name="certificate_url" type="url" defaultValue={editingItem?.certificate_url} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" name="description" defaultValue={editingItem?.description} rows={3} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="skills">Skills Learned (comma-separated)</Label>
                  <Input id="skills" value={skillsInput} onChange={(e) => setSkillsInput(e.target.value)} placeholder="Python, Machine Learning, Data Analysis" />
                </div>
                <Button type="submit" className="bg-green-600 hover:bg-green-700" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {editingItem ? 'Updating...' : 'Adding...'}
                    </>
                  ) : (
                    <>{editingItem ? 'Update' : 'Add'} Course</>
                  )}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {courses.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <GraduationCap className="h-12 w-12 text-slate-400 mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">No courses yet</h3>
              <p className="text-slate-600 text-center mb-4">Add your online courses and certifications</p>
              <Button onClick={() => openDialog()} className="bg-green-600 hover:bg-green-700">
                <Plus className="mr-2 h-4 w-4" />
                Add Your First Course
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {courses.map((course) => (
              <Card key={course.id} className="border-slate-200 hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{course.title}</CardTitle>
                      <p className="text-slate-600 text-sm mt-1">{course.platform}</p>
                      {course.instructor && <p className="text-slate-500 text-sm">by {course.instructor}</p>}
                      <p className="text-sm text-slate-500 mt-1">
                        Completed: {format(new Date(course.completion_date), 'MMM yyyy')}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => openDialog(course)} disabled={submitting || deleting === course.id}>
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDelete(course.id)} disabled={deleting === course.id}>
                        {deleting === course.id ? (
                          <Loader2 className="h-4 w-4 animate-spin text-red-600" />
                        ) : (
                          <Trash2 className="h-4 w-4 text-red-600" />
                        )}
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {course.description && <p className="text-slate-700 text-sm mb-3">{course.description}</p>}
                  {course.certificate_url && (
                    <a href={course.certificate_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-sm flex items-center gap-1 mb-3">
                      View Certificate <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {course.skills_learned.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {course.skills_learned.map((skill, idx) => (
                        <Badge key={idx} variant="secondary" className="bg-green-100 text-green-700">{skill}</Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
