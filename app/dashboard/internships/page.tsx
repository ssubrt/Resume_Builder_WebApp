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
import { supabase, Internship } from '@/lib/supabase';
import toast  from 'react-hot-toast';
import { Plus, Edit2, Trash2, Loader2, Briefcase } from 'lucide-react';
import { format } from 'date-fns';

export default function InternshipsPage() {
  const { user } = useAuth();
  const [internships, setInternships] = useState<Internship[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Internship | null>(null);
  const [skillsInput, setSkillsInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchInternships();
    }
  }, [user]);

  const fetchInternships = async () => {
    try {
      const { data, error } = await supabase
        .from('internships')
        .select('*')
        .eq('user_id', user!.id)
        .order('start_date', { ascending: false });

      if (error) throw error;
      setInternships(data || []);
    } catch (error: any) {
      toast.error('Failed to load internships');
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
      company: formData.get('company') as string,
      position: formData.get('position') as string,
      location: formData.get('location') as string,
      start_date: formData.get('start_date') as string,
      end_date: formData.get('end_date') as string || null,
      description: formData.get('description') as string,
      skills_used: skillsInput.split(',').map(s => s.trim()).filter(Boolean),
      updated_at: new Date().toISOString(),
    };

    try {
      if (editingItem) {
        const { error } = await supabase
          .from('internships')
          .update(data)
          .eq('id', editingItem.id);
        if (error) throw error;
        toast.success('Internship updated successfully!');
      } else {
        const { error } = await supabase.from('internships').insert([data]);
        if (error) throw error;
        toast.success('Internship added successfully!');
      }
      setDialogOpen(false);
      setEditingItem(null);
      setSkillsInput('');
      fetchInternships();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save internship');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this internship?')) return;
    if (deleting) return;
    setDeleting(id);

    try {
      const { error } = await supabase.from('internships').delete().eq('id', id);
      if (error) throw error;
      toast.success('Internship deleted successfully!');
      fetchInternships();
    } catch (error: any) {
      toast.error('Failed to delete internship');
    } finally {
      setDeleting(null);
    }
  };

  const openDialog = (item?: Internship) => {
    if (item) {
      setEditingItem(item);
      setSkillsInput(item.skills_used.join(', '));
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
            <h1 className="text-3xl font-bold text-slate-900">Internships</h1>
            <p className="text-slate-600 mt-2">Manage your internship experiences</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => openDialog()} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="mr-2 h-4 w-4" />
                Add Internship
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingItem ? 'Edit' : 'Add'} Internship</DialogTitle>
                <DialogDescription>Fill in the details about your internship experience</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="company">Company</Label>
                    <Input id="company" name="company" defaultValue={editingItem?.company} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="position">Position</Label>
                    <Input id="position" name="position" defaultValue={editingItem?.position} required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input id="location" name="location" defaultValue={editingItem?.location} placeholder="City, Country" />
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="start_date">Start Date</Label>
                    <Input id="start_date" name="start_date" type="date" defaultValue={editingItem?.start_date} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="end_date">End Date (Leave empty if current)</Label>
                    <Input id="end_date" name="end_date" type="date" defaultValue={editingItem?.end_date || ''} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" name="description" defaultValue={editingItem?.description} rows={4} placeholder="Describe your responsibilities and achievements..." />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="skills">Skills Used (comma-separated)</Label>
                  <Input id="skills" value={skillsInput} onChange={(e) => setSkillsInput(e.target.value)} placeholder="React, Node.js, PostgreSQL" />
                </div>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {editingItem ? 'Updating...' : 'Adding...'}
                    </>
                  ) : (
                    <>{editingItem ? 'Update' : 'Add'} Internship</>
                  )}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {internships.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Briefcase className="h-12 w-12 text-slate-400 mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">No internships yet</h3>
              <p className="text-slate-600 text-center mb-4">Start building your profile by adding your first internship experience</p>
              <Button onClick={() => openDialog()} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="mr-2 h-4 w-4" />
                Add Your First Internship
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {internships.map((internship) => (
              <Card key={internship.id} className="border-slate-200 hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-xl">{internship.position}</CardTitle>
                      <p className="text-slate-600 font-medium mt-1">{internship.company}</p>
                      <p className="text-sm text-slate-500 mt-1">
                        {internship.location && `${internship.location} • `}
                        {format(new Date(internship.start_date), 'MMM yyyy')} - {internship.end_date ? format(new Date(internship.end_date), 'MMM yyyy') : 'Present'}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => openDialog(internship)} disabled={submitting || deleting === internship.id}>
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDelete(internship.id)} disabled={deleting === internship.id}>
                        {deleting === internship.id ? (
                          <Loader2 className="h-4 w-4 animate-spin text-red-600" />
                        ) : (
                          <Trash2 className="h-4 w-4 text-red-600" />
                        )}
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {internship.description && (
                    <p className="text-slate-700 mb-4 whitespace-pre-line">{internship.description}</p>
                  )}
                  {internship.skills_used.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {internship.skills_used.map((skill, idx) => (
                        <Badge key={idx} variant="secondary">{skill}</Badge>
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
