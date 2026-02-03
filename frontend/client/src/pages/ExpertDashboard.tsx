import { useStore } from "@/lib/store";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Calendar, Edit2, FileDown, CheckCircle, Clock } from "lucide-react";
import { useForm } from "react-hook-form";
import { format } from "date-fns";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { handleImgFallback } from "@/lib/images";

function formatProjectDate(dateStr: string): string {
  if (!dateStr) return "Unknown";
  // Handle formats like "2018-2020", "2022", "2022-01-15"
  const parts = dateStr.split("-");
  if (parts.length === 3) {
    // ISO date format: YYYY-MM-DD
    try {
      return format(new Date(dateStr), "MMM yyyy");
    } catch {
      return dateStr;
    }
  }
  // Return year range or single year as-is
  return dateStr;
}

interface ProjectFormValues {
  title: string;
  description: string;
  category: string;
  date: string;
  skills: string;
  imageUrl: string;
}

export default function ExpertDashboard() {
  const { currentUser, addProject } = useStore();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<ProjectFormValues>();
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);

  // Bypass authentication check
  // if (!currentUser) {
  //   setLocation("/login");
  //   return null;
  // }
  
  // if (currentUser?.user_role !== "expert") {
  //   setLocation("/");
  //   return null;
  // }

  // Small preview helper component (kept inline for simplicity)
  function PreviewImage({ imageUrl }: { imageUrl?: string }) {
    if (!imageUrl) return null;
    return (
      <div className="w-full max-h-48 overflow-hidden rounded-md">
        <img src={imageUrl} alt="preview" loading="lazy" decoding="async" onError={(e) => handleImgFallback(e as any)} data-name={currentUser.name} className="w-full object-cover" />
      </div>
    );
  }

  if (!currentUser) {
    setLocation("/login");
    return null;
  }

  if (currentUser.user_role !== "expert") {
    setLocation("/");
    return null;
  }

  const onSubmit = async (data: ProjectFormValues) => {
    try {
      if (editingProjectId) {
        await (await import('@/lib/store')).useStore.getState().updateProject(editingProjectId, {
          title: data.title,
          description: data.description,
          category: data.category,
          date: data.date,
          skills: data.skills.split(',').map(s => s.trim()).filter(Boolean),
          imageUrl: data.imageUrl,
        });
        toast({ title: 'Project Updated', description: 'Your project has been updated.' });
      } else {
        await addProject({
          ...data,
          skills: data.skills.split(',').map(s => s.trim()).filter(Boolean),
        });
        toast({ title: 'Project Added', description: 'Your project has been successfully added to your portfolio.' });
      }

      setIsDialogOpen(false);
      reset();
      setEditingProjectId(null);
    } catch (err) {
      toast({ variant: 'destructive', title: editingProjectId ? 'Failed to update project' : 'Failed to add project', description: 'Please try again' });
    }
  };

  const certificationStatusIcon = currentUser.certification_status === "certified" ? (
    <CheckCircle className="h-5 w-5 text-green-600" />
  ) : (
    <Clock className="h-5 w-5 text-yellow-600" />
  );

  return (
    <div className="container px-4 md:px-6 py-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-serif font-bold tracking-tight">Expert Portfolio</h1>
          <p className="text-muted-foreground mt-1">Manage your profile, skills, and verified credentials.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted">
            {certificationStatusIcon}
            <span className="text-sm font-medium">
              {currentUser.certification_status === "certified" ? "Certified" : "Pending Review"}
            </span>
          </div>
          <Button variant="outline" onClick={() => setLocation("/cv-generator")}>
            <FileDown className="mr-2 h-4 w-4" />
            Generate CV
          </Button>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                <Plus className="mr-2 h-4 w-4" />
                Add Project
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[550px]">
              <DialogHeader>
                <DialogTitle>Add New Project</DialogTitle>
                <DialogDescription>
                  Add a verified project to your expert portfolio. Include detailed descriptions and relevant skills.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
                {editingProjectId && (
                  <div className="text-sm text-muted-foreground">Editing project <span className="font-medium">{editingProjectId}</span></div>
                )}
                <div className="grid gap-2">
                  <Label htmlFor="title">Project Title</Label>
                  <Input id="title" {...register("title", { required: true })} placeholder="e.g. Sustainable Bridge Design" />
                  {errors.title && <span className="text-destructive text-xs">Required</span>}
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="category">Category</Label>
                    <Input id="category" {...register("category", { required: true })} placeholder="e.g. Engineering" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="date">Completion Date</Label>
                    <Input id="date" type="date" {...register("date", { required: true })} />
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" {...register("description", { required: true })} placeholder="Describe the project, your role, and impact..." />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="skills">Skills (comma-separated)</Label>
                  <Input id="skills" {...register("skills", { required: true })} placeholder="e.g. Urban Planning, GIS, Community Engagement" />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="imageUrl">Image URL or Upload</Label>

                  <div className="flex gap-2 items-start">
                    <Input id="imageUrl" {...register("imageUrl")} placeholder="https://... or upload an image" />
                    <div className="w-36">
                      <label className="cursor-pointer inline-block w-full">
                        <input id="file" type="file" className="hidden" accept="image/*" onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          try {
                            const url = await (await import('@/lib/store')).useStore.getState().uploadProjectImage(file);
                            setValue('imageUrl', url);
                          } catch (err) {
                            toast({ variant: 'destructive', title: 'Upload failed', description: 'Unable to upload image' });
                          }
                        }} />
                        <Button variant="outline" as="span" className="w-full">Upload</Button>
                      </label>
                    </div>
                  </div>

                  <div className="mt-2 border-dashed border rounded-md p-3 text-center" onDragOver={(e) => e.preventDefault()} onDrop={async (e) => {
                    e.preventDefault();
                    const f = Array.from(e.dataTransfer?.files || [])[0];
                    if (!f) return;
                    try {
                      const url = await (await import('@/lib/store')).useStore.getState().uploadProjectImage(f);
                      setValue('imageUrl', url);
                    } catch (err) {
                      toast({ variant: 'destructive', title: 'Upload failed', description: 'Unable to upload image' });
                    }
                  }}>
                    <p className="text-sm text-muted-foreground">Drag & drop an image here, or use the upload button.</p>
                  </div>

                  {/* Preview */}
                  <div className="mt-2">
                    { /* show preview when imageUrl is present */ }
                    <PreviewImage imageUrl={(watch as any)('imageUrl')} />
                  </div>
                </div>

                <DialogFooter>
                  <Button type="submit" className="w-full">Add Project</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Profile Card */}
      <Card className="mb-8">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle>{currentUser.name}</CardTitle>
              <CardDescription>{currentUser.title}</CardDescription>
            </div>
            <Badge variant={currentUser.certification_status === "certified" ? "default" : "secondary"}>
              {currentUser.certification_status === "certified" ? "Certified" : "Pending"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="text-sm font-medium text-muted-foreground">Location</h4>
              <p className="text-base">{currentUser.location || "Not specified"}</p>
            </div>
            <div>
              <h4 className="text-sm font-medium text-muted-foreground">OXID</h4>
              <p className="text-base font-mono">{currentUser.oxid}</p>
            </div>
          </div>
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-2">Bio</h4>
            <p className="text-base leading-relaxed">{currentUser.bio || "No bio added yet. Edit your profile to add one."}</p>
          </div>
          <Button variant="outline" onClick={() => setLocation("/profile")}>
            <Edit2 className="mr-2 h-4 w-4" />
            Edit Profile
          </Button>
        </CardContent>
      </Card>

      {/* Skills & Education */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Core Competencies</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {currentUser.skills && currentUser.skills.length > 0 ? (
                currentUser.skills.map((skill: string) => (
                  <Badge key={skill} variant="secondary">{skill}</Badge>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No skills added yet</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Education</CardTitle>
          </CardHeader>
          <CardContent>
            {currentUser.education && currentUser.education.length > 0 ? (
              <div className="space-y-2">
                {currentUser.education.map((edu: any, i: number) => (
                  <div key={`${edu.degree}-${i}`} className="text-sm">
                    <p className="font-medium">{edu.degree}</p>
                    <p className="text-muted-foreground text-xs">{edu.institution}, {edu.year}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No education added yet</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Projects */}
      <Card>
        <CardHeader>
          <CardTitle>Project History</CardTitle>
          <CardDescription>Your verified and published projects</CardDescription>
        </CardHeader>
        <CardContent>
          {currentUser.projects && currentUser.projects.length > 0 ? (
            <div className="space-y-4">
              {currentUser.projects.map((project: any) => (
                <div key={project.id} className="border rounded-lg p-4 hover:bg-muted/50 transition">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-semibold">{project.title}</h3>
                      <p className="text-sm text-muted-foreground">{project.category}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {formatProjectDate(project.date)}
                      </span>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => {
                          // open edit dialog with values
                          setEditingProjectId(project.id);
                          setValue('title', project.title);
                          setValue('description', project.description);
                          setValue('category', project.category);
                          setValue('date', project.date);
                          setValue('skills', (project.skills || []).join(', '));
                          setValue('imageUrl', project.imageUrl || '');
                          setIsDialogOpen(true);
                        }}>
                          <Edit2 className="h-4 w-4" />
                        </Button>

                        <Button variant="ghost" size="sm" onClick={async () => {
                          const ok = confirm('Delete this project? This action cannot be undone.');
                          if (!ok) return;
                          try {
                            await (await import('@/lib/store')).useStore.getState().deleteProject(project.id);
                            toast({ title: 'Project deleted', description: 'The project was removed.' });
                          } catch (err) {
                            toast({ variant: 'destructive', title: 'Delete failed', description: 'Could not delete project' });
                          }
                        }}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  {project.imageUrl && (
                    <div className="mb-2 w-full max-h-44 overflow-hidden rounded">
                      <img src={project.imageUrl} alt={project.title} loading="lazy" decoding="async" onError={(e)=>handleImgFallback(e as any)} data-name={project.title} className="w-full h-full object-cover" />
                    </div>
                  )}

                  <p className="text-sm mb-3">{project.description}</p>
                  {project.skills && project.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {project.skills.map((skill: string) => (
                        <Badge key={skill} variant="outline" className="text-xs">{skill}</Badge>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No projects added yet</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
