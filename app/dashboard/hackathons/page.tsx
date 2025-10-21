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
import { supabase, Hackathon } from '@/lib/supabase';
import  toast  from 'react-hot-toast';
import { Plus, Edit2, Trash2, Loader2, Trophy, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';

export default function HackathonsPage() {
  const { user } = useAuth();
  const [hackathons, setHackathons] = useState<Hackathon[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Hackathon | null>(null);
  const [techInput, setTechInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    if (user) fetchHackathons();
  }, [user]);

  const fetchHackathons = async () => {
    try {
      const { data, error } = await supabase
        .from('hackathons')
        .select('*')
        .eq('user_id', user!.id)
        .order('date', { ascending: false });
      if (error) throw error;
      setHackathons(data || []);
    } catch (error: any) {
      toast.error('Failed to load hackathons');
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
      name: formData.get('name') as string,
      organizer: formData.get('organizer') as string,
      date: formData.get('date') as string,
      position: formData.get('position') as string,
      project_title: formData.get('project_title') as string,
      description: formData.get('description') as string,
      technologies: techInput.split(',').map(s => s.trim()).filter(Boolean),
      team_size: parseInt(formData.get('team_size') as string) || 1,
      certificate_url: formData.get('certificate_url') as string,
      updated_at: new Date().toISOString(),
    };

    try {
      if (editingItem) {
        const { error } = await supabase.from('hackathons').update(data).eq('id', editingItem.id);
        if (error) throw error;
        toast.success('Hackathon updated successfully!');
      } else {
        const { error } = await supabase.from('hackathons').insert([data]);
        if (error) throw error;
        toast.success('Hackathon added successfully!');
      }
      setDialogOpen(false);
      setEditingItem(null);
      setTechInput('');
      fetchHackathons();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save hackathon');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this hackathon?')) return;
    if (deleting) return;
    setDeleting(id);
    try {
      const { error } = await supabase.from('hackathons').delete().eq('id', id);
      if (error) throw error;
      toast.success('Hackathon deleted successfully!');
      fetchHackathons();
    } catch (error: any) {
      toast.error('Failed to delete hackathon');
    } finally {
      setDeleting(null);
    }
  };

  const openDialog = (item?: Hackathon) => {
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
            <h1 className="text-3xl font-bold text-slate-900">Hackathons</h1>
            <p className="text-slate-600 mt-2">Track your hackathon participations and achievements</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => openDialog()} className="bg-red-600 hover:bg-red-700">
                <Plus className="mr-2 h-4 w-4" />
                Add Hackathon
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingItem ? 'Edit' : 'Add'} Hackathon</DialogTitle>
                <DialogDescription>Add details about your hackathon participation</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name">Hackathon Name</Label>
                    <Input id="name" name="name" defaultValue={editingItem?.name} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="organizer">Organizer</Label>
                    <Input id="organizer" name="organizer" defaultValue={editingItem?.organizer} required />
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="date">Date</Label>
                    <Input id="date" name="date" type="date" defaultValue={editingItem?.date} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="position">Position/Award</Label>
                    <Input id="position" name="position" defaultValue={editingItem?.position} placeholder="Winner, Runner-up, Finalist" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="project_title">Project Title</Label>
                  <Input id="project_title" name="project_title" defaultValue={editingItem?.project_title} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Project Description</Label>
                  <Textarea id="description" name="description" defaultValue={editingItem?.description} rows={3} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="technologies">Technologies (comma-separated)</Label>
                  <Input id="technologies" value={techInput} onChange={(e) => setTechInput(e.target.value)} placeholder="React, Firebase, OpenAI" />
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="team_size">Team Size</Label>
                    <Input id="team_size" name="team_size" type="number" min="1" defaultValue={editingItem?.team_size || 1} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="certificate_url">Certificate URL</Label>
                    <Input id="certificate_url" name="certificate_url" type="url" defaultValue={editingItem?.certificate_url} />
                  </div>
                </div>
                <Button type="submit" className="bg-red-600 hover:bg-red-700" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {editingItem ? 'Updating...' : 'Adding...'}
                    </>
                  ) : (
                    <>{editingItem ? 'Update' : 'Add'} Hackathon</>
                  )}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {hackathons.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Trophy className="h-12 w-12 text-slate-400 mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">No hackathons yet</h3>
              <p className="text-slate-600 text-center mb-4">Document your hackathon participations and achievements</p>
              <Button onClick={() => openDialog()} className="bg-red-600 hover:bg-red-700">
                <Plus className="mr-2 h-4 w-4" />
                Add Your First Hackathon
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {hackathons.map((hackathon) => (
              <Card key={hackathon.id} className="border-slate-200 hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{hackathon.name}</CardTitle>
                      <p className="text-slate-600 text-sm mt-1">{hackathon.organizer}</p>
                      <p className="text-sm text-slate-500">{format(new Date(hackathon.date), 'MMM yyyy')}</p>
                      {hackathon.position && (
                        <Badge className="mt-2 bg-red-100 text-red-700">{hackathon.position}</Badge>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => openDialog(hackathon)} disabled={submitting || deleting === hackathon.id}>
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDelete(hackathon.id)} disabled={deleting === hackathon.id}>
                        {deleting === hackathon.id ? (
                          <Loader2 className="h-4 w-4 animate-spin text-red-600" />
                        ) : (
                          <Trash2 className="h-4 w-4 text-red-600" />
                        )}
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <h4 className="font-medium text-slate-900 mb-2">{hackathon.project_title}</h4>
                  {hackathon.description && <p className="text-slate-700 text-sm mb-3">{hackathon.description}</p>}
                  <p className="text-sm text-slate-600 mb-3">Team Size: {hackathon.team_size}</p>
                  {hackathon.certificate_url && (
                    <a href={hackathon.certificate_url} target="_blank" rel="noopener noreferrer" className="text-red-600 hover:underline text-sm flex items-center gap-1 mb-3">
                      View Certificate <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {hackathon.technologies.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {hackathon.technologies.map((tech, idx) => (
                        <Badge key={idx} variant="secondary">{tech}</Badge>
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
