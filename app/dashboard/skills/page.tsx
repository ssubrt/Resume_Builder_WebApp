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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase, Skill, Achievement } from '@/lib/supabase';
import  toast  from 'react-hot-toast';
import { Plus, Edit2, Trash2, Loader2, Award, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';

export default function SkillsPage() {
  const { user } = useAuth();
  const [skills, setSkills] = useState<Skill[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [skillDialogOpen, setSkillDialogOpen] = useState(false);
  const [achievementDialogOpen, setAchievementDialogOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);
  const [editingAchievement, setEditingAchievement] = useState<Achievement | null>(null);
  const [skillCategory, setSkillCategory] = useState('');
  const [skillProficiency, setSkillProficiency] = useState('');
  const [submittingSkill, setSubmittingSkill] = useState(false);
  const [submittingAchievement, setSubmittingAchievement] = useState(false);
  const [deletingSkill, setDeletingSkill] = useState<string | null>(null);
  const [deletingAchievement, setDeletingAchievement] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      const [skillsData, achievementsData] = await Promise.all([
        supabase.from('skills').select('*').eq('user_id', user!.id).order('category'),
        supabase.from('achievements').select('*').eq('user_id', user!.id).order('date', { ascending: false }),
      ]);
      if (skillsData.error) throw skillsData.error;
      if (achievementsData.error) throw achievementsData.error;
      setSkills(skillsData.data || []);
      setAchievements(achievementsData.data || []);
    } catch (error: any) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSkillSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submittingSkill) return;
    setSubmittingSkill(true);
    const formData = new FormData(e.currentTarget);

    const data = {
      user_id: user!.id,
      name: formData.get('name') as string,
      category: skillCategory,
      proficiency: skillProficiency,
      verified: false,
    };

    try {
      if (editingSkill) {
        const { error } = await supabase.from('skills').update(data).eq('id', editingSkill.id);
        if (error) throw error;
        toast.success('Skill updated!');
      } else {
        const { error } = await supabase.from('skills').insert([data]);
        if (error) throw error;
        toast.success('Skill added!');
      }
      setSkillDialogOpen(false);
      setEditingSkill(null);
      fetchData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save skill');
    } finally {
      setSubmittingSkill(false);
    }
  };

  const handleAchievementSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submittingAchievement) return;
    setSubmittingAchievement(true);
    const formData = new FormData(e.currentTarget);

    const data = {
      user_id: user!.id,
      title: formData.get('title') as string,
      issuer: formData.get('issuer') as string,
      date: formData.get('date') as string,
      description: formData.get('description') as string,
      certificate_url: formData.get('certificate_url') as string,
    };

    try {
      if (editingAchievement) {
        const { error } = await supabase.from('achievements').update(data).eq('id', editingAchievement.id);
        if (error) throw error;
        toast.success('Achievement updated!');
      } else {
        const { error } = await supabase.from('achievements').insert([data]);
        if (error) throw error;
        toast.success('Achievement added!');
      }
      setAchievementDialogOpen(false);
      setEditingAchievement(null);
      fetchData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save achievement');
    } finally {
      setSubmittingAchievement(false);
    }
  };

  const deleteSkill = async (id: string) => {
    if (!confirm('Delete this skill?')) return;
    if (deletingSkill) return;
    setDeletingSkill(id);
    try {
      const { error } = await supabase.from('skills').delete().eq('id', id);
      if (error) throw error;
      toast.success('Skill deleted!');
      fetchData();
    } catch (error: any) {
      toast.error('Failed to delete skill');
    } finally {
      setDeletingSkill(null);
    }
  };

  const deleteAchievement = async (id: string) => {
    if (!confirm('Delete this achievement?')) return;
    if (deletingAchievement) return;
    setDeletingAchievement(id);
    try {
      const { error } = await supabase.from('achievements').delete().eq('id', id);
      if (error) throw error;
      toast.success('Achievement deleted!');
      fetchData();
    } catch (error: any) {
      toast.error('Failed to delete achievement');
    } finally {
      setDeletingAchievement(null);
    }
  };

  const openSkillDialog = (item?: Skill) => {
    if (item) {
      setEditingSkill(item);
      setSkillCategory(item.category);
      setSkillProficiency(item.proficiency);
    } else {
      setEditingSkill(null);
      setSkillCategory('');
      setSkillProficiency('');
    }
    setSkillDialogOpen(true);
  };

  const openAchievementDialog = (item?: Achievement) => {
    setEditingAchievement(item || null);
    setAchievementDialogOpen(true);
  };

  const groupedSkills = skills.reduce((acc, skill) => {
    if (!acc[skill.category]) acc[skill.category] = [];
    acc[skill.category].push(skill);
    return acc;
  }, {} as Record<string, Skill[]>);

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
      <div className="space-y-8">
        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Skills</h1>
              <p className="text-slate-600 mt-2">Manage your technical and soft skills</p>
            </div>
            <Dialog open={skillDialogOpen} onOpenChange={setSkillDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => openSkillDialog()}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Skill
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editingSkill ? 'Edit' : 'Add'} Skill</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSkillSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Skill Name</Label>
                    <Input id="name" name="name" defaultValue={editingSkill?.name} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Select value={skillCategory} onValueChange={setSkillCategory} required>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Programming">Programming</SelectItem>
                        <SelectItem value="Frameworks">Frameworks</SelectItem>
                        <SelectItem value="Databases">Databases</SelectItem>
                        <SelectItem value="DevOps">DevOps</SelectItem>
                        <SelectItem value="Design">Design</SelectItem>
                        <SelectItem value="Soft Skills">Soft Skills</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="proficiency">Proficiency</Label>
                    <Select value={skillProficiency} onValueChange={setSkillProficiency} required>
                      <SelectTrigger>
                        <SelectValue placeholder="Select proficiency" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Beginner">Beginner</SelectItem>
                        <SelectItem value="Intermediate">Intermediate</SelectItem>
                        <SelectItem value="Advanced">Advanced</SelectItem>
                        <SelectItem value="Expert">Expert</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button type="submit" disabled={submittingSkill}>
                    {submittingSkill ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        {editingSkill ? 'Updating...' : 'Adding...'}
                      </>
                    ) : (
                      <>{editingSkill ? 'Update' : 'Add'} Skill</>
                    )}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {skills.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Award className="h-12 w-12 text-slate-400 mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">No skills yet</h3>
                <p className="text-slate-600 text-center mb-4">Add your skills and proficiency levels</p>
                <Button onClick={() => openSkillDialog()}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Your First Skill
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6">
              {Object.entries(groupedSkills).map(([category, categorySkills]) => (
                <Card key={category}>
                  <CardHeader>
                    <CardTitle className="text-lg">{category}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-3">
                      {categorySkills.map((skill) => (
                        <div key={skill.id} className="group relative">
                          <Badge variant="secondary" className="pr-8">
                            {skill.name} - {skill.proficiency}
                          </Badge>
                          <div className="absolute right-1 top-1/2 -translate-y-1/2 hidden group-hover:flex gap-1">
                            <Button variant="ghost" size="sm" className="h-5 w-5 p-0" onClick={() => openSkillDialog(skill)} disabled={submittingSkill || deletingSkill === skill.id}>
                              <Edit2 className="h-3 w-3" />
                            </Button>
                            <Button variant="ghost" size="sm" className="h-5 w-5 p-0" onClick={() => deleteSkill(skill.id)} disabled={deletingSkill === skill.id}>
                              {deletingSkill === skill.id ? (
                                <Loader2 className="h-3 w-3 animate-spin text-red-600" />
                              ) : (
                                <Trash2 className="h-3 w-3 text-red-600" />
                              )}
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Achievements & Awards</h2>
              <p className="text-slate-600 mt-2">Showcase your awards and recognitions</p>
            </div>
            <Dialog open={achievementDialogOpen} onOpenChange={setAchievementDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => openAchievementDialog()}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Achievement
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editingAchievement ? 'Edit' : 'Add'} Achievement</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAchievementSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Title</Label>
                    <Input id="title" name="title" defaultValue={editingAchievement?.title} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="issuer">Issuer</Label>
                    <Input id="issuer" name="issuer" defaultValue={editingAchievement?.issuer} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="date">Date</Label>
                    <Input id="date" name="date" type="date" defaultValue={editingAchievement?.date} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea id="description" name="description" defaultValue={editingAchievement?.description} rows={3} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="certificate_url">Certificate URL</Label>
                    <Input id="certificate_url" name="certificate_url" type="url" defaultValue={editingAchievement?.certificate_url} />
                  </div>
                  <Button type="submit" disabled={submittingAchievement}>
                    {submittingAchievement ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        {editingAchievement ? 'Updating...' : 'Adding...'}
                      </>
                    ) : (
                      <>{editingAchievement ? 'Update' : 'Add'} Achievement</>
                    )}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {achievements.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Award className="h-12 w-12 text-slate-400 mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">No achievements yet</h3>
                <p className="text-slate-600 text-center mb-4">Add your awards and recognitions</p>
                <Button onClick={() => openAchievementDialog()}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Your First Achievement
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {achievements.map((achievement) => (
                <Card key={achievement.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{achievement.title}</CardTitle>
                        <p className="text-slate-600 text-sm mt-1">{achievement.issuer}</p>
                        <p className="text-sm text-slate-500">{format(new Date(achievement.date), 'MMM yyyy')}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => openAchievementDialog(achievement)} disabled={submittingAchievement || deletingAchievement === achievement.id}>
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => deleteAchievement(achievement.id)} disabled={deletingAchievement === achievement.id}>
                          {deletingAchievement === achievement.id ? (
                            <Loader2 className="h-4 w-4 animate-spin text-red-600" />
                          ) : (
                            <Trash2 className="h-4 w-4 text-red-600" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {achievement.description && <p className="text-slate-700 text-sm mb-3">{achievement.description}</p>}
                    {achievement.certificate_url && (
                      <a href={achievement.certificate_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-sm flex items-center gap-1">
                        View Certificate <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
