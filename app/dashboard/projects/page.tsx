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
import { supabase, Project } from '@/lib/supabase';
import toast  from 'react-hot-toast';
import { Plus, Edit2, Trash2, Loader2, Code, Github, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';

export default function ProjectsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Project | null>(null);
  const [techInput, setTechInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchProjects();
    }
  }, [user]);

  const fetchProjects = async () => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('user_id', user!.id)
        .order('start_date', { ascending: false });

      if (error) throw error;
      setProjects(data || []);
    } catch (error: any) {
      toast.error('Failed to load projects');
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
      description: formData.get('description') as string,
      technologies: techInput.split(',').map(s => s.trim()).filter(Boolean),
      start_date: formData.get('start_date') as string,
      end_date: formData.get('end_date') as string || null,
      github_url: formData.get('github_url') as string,
      demo_url: formData.get('demo_url') as string,
      image_url: formData.get('image_url') as string,
      updated_at: new Date().toISOString(),
    };

    try {
      if (editingItem) {
        const { error } = await supabase.from('projects').update(data).eq('id', editingItem.id);
        if (error) throw error;
        toast.success('Project updated successfully!');
      } else {
        const { error } = await supabase.from('projects').insert([data]);
        if (error) throw error;
        toast.success('Project added successfully!');
      }
      setDialogOpen(false);
      setEditingItem(null);
      setTechInput('');
      fetchProjects();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save project');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this project?')) return;
    if (deleting) return;
    setDeleting(id);

    try {
      const { error } = await supabase.from('projects').delete().eq('id', id);
      if (error) throw error;
      toast.success('Project deleted successfully!');
      fetchProjects();
    } catch (error: any) {
      toast.error('Failed to delete project');
    } finally {
      setDeleting(null);
    }
  };

  const openDialog = (item?: Project) => {
    if (item) {
      setEditingItem(item);
      setTechInput(item.technologies.join(', '));
    } else {
      setEditingItem(null);
      setTechInput('');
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
            <h1 className="text-3xl font-bold text-slate-900">Projects</h1>
            <p className="text-slate-600 mt-2">Showcase your development projects</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => openDialog()} className="bg-orange-600 hover:bg-orange-700">
                <Plus className="mr-2 h-4 w-4" />
                Add Project
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingItem ? 'Edit' : 'Add'} Project</DialogTitle>
                <DialogDescription>Add details about your project</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Project Title</Label>
                  <Input id="title" name="title" defaultValue={editingItem?.title} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" name="description" defaultValue={editingItem?.description} rows={4} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="technologies">Technologies (comma-separated)</Label>
                  <Input id="technologies" value={techInput} onChange={(e) => setTechInput(e.target.value)} placeholder="React, Node.js, MongoDB" required />
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="start_date">Start Date</Label>
                    <Input id="start_date" name="start_date" type="date" defaultValue={editingItem?.start_date} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="end_date">End Date (Leave empty if ongoing)</Label>
                    <Input id="end_date" name="end_date" type="date" defaultValue={editingItem?.end_date || ''} />
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="github_url">GitHub URL</Label>
                    <Input id="github_url" name="github_url" type="url" defaultValue={editingItem?.github_url} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="demo_url">Live Demo URL</Label>
                    <Input id="demo_url" name="demo_url" type="url" defaultValue={editingItem?.demo_url} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="image_url">Project Image URL</Label>
                  <Input id="image_url" name="image_url" type="url" defaultValue={editingItem?.image_url} />
                </div>
                <Button type="submit" className="bg-orange-600 hover:bg-orange-700" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {editingItem ? 'Updating...' : 'Adding...'}
                    </>
                  ) : (
                    <>{editingItem ? 'Update' : 'Add'} Project</>
                  )}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {projects.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Code className="h-12 w-12 text-slate-400 mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">No projects yet</h3>
              <p className="text-slate-600 text-center mb-4">Showcase your development projects</p>
              <Button onClick={() => openDialog()} className="bg-orange-600 hover:bg-orange-700">
                <Plus className="mr-2 h-4 w-4" />
                Add Your First Project
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {projects.map((project) => (
              <Card key={project.id} className="border-slate-200 hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-xl">{project.title}</CardTitle>
                      <p className="text-sm text-slate-500 mt-1">
                        {format(new Date(project.start_date), 'MMM yyyy')} - {project.end_date ? format(new Date(project.end_date), 'MMM yyyy') : 'Ongoing'}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => openDialog(project)} disabled={submitting || deleting === project.id}>
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDelete(project.id)} disabled={deleting === project.id}>
                        {deleting === project.id ? (
                          <Loader2 className="h-4 w-4 animate-spin text-red-600" />
                        ) : (
                          <Trash2 className="h-4 w-4 text-red-600" />
                        )}
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-700 mb-4">{project.description}</p>
                  <div className="flex gap-3 mb-4">
                    {project.github_url && (
                      <a href={project.github_url} target="_blank" rel="noopener noreferrer" className="text-slate-600 hover:text-slate-900 flex items-center gap-1 text-sm">
                        <Github className="h-4 w-4" /> GitHub
                      </a>
                    )}
                    {project.demo_url && (
                      <a href={project.demo_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-700 flex items-center gap-1 text-sm">
                        <ExternalLink className="h-4 w-4" /> Live Demo
                      </a>
                    )}
                  </div>
                  {project.technologies.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {project.technologies.map((tech, idx) => (
                        <Badge key={idx} variant="secondary" className="bg-orange-100 text-orange-700">{tech}</Badge>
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
