import { useStore } from "@/lib/store";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Calendar, Edit2, FileDown } from "lucide-react";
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

export default function Dashboard() {
  const { currentUser, addProject } = useStore();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProjectFormValues>();

  // Authentication check removed
  // if (!currentUser) {
  //   setLocation("/login");
  //   return null;
  // }

  const onSubmit = async (data: ProjectFormValues) => {
    try {
      await addProject({
        ...data,
        skills: data.skills.split(',').map(s => s.trim()).filter(Boolean),
      });
      toast({
        title: "Project Added",
        description: "Your project has been successfully verified and added to your portfolio.",
      });
      setIsDialogOpen(false);
      reset();
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Failed to add project",
        description: "Please try again",
      });
    }
  };

  return (
    <div className="container px-4 md:px-6 py-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-serif font-bold tracking-tight">Expert Dashboard</h1>
          <p className="text-muted-foreground mt-1">Manage your portfolio and verified credentials.</p>
        </div>
        <div className="flex items-center gap-3">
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
                  Add a verified project to your expert history. All entries will be tagged with your OXID.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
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
                  <Textarea 
                    id="description" 
                    {...register("description", { required: true })} 
                    placeholder="Describe your role, impact, and the outcome..." 
                    className="min-h-[100px]"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="skills">Skills Used (comma separated)</Label>
                  <Input id="skills" {...register("skills")} placeholder="e.g. AutoCAD, Project Management, Steel Structures" />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="imageUrl">Image URL (Optional)</Label>
                  <Input id="imageUrl" {...register("imageUrl")} placeholder="https://..." />
                </div>

                <DialogFooter className="pt-4">
                  <Button type="submit">Verify & Add Project</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-[300px_1fr]">
        <div className="space-y-6">
          <Card className="bg-secondary/20 border-0">
            <CardHeader>
              <CardTitle className="text-lg">Profile Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full overflow-hidden bg-background">
                  <img src={currentUser.avatar} alt="Avatar" data-name={currentUser.name} loading="lazy" decoding="async" onError={(e) => handleImgFallback(e)} className="h-full w-full object-cover" />
                </div>
                <div>
                  <div className="font-bold">{currentUser.name}</div>
                  <div className="text-xs font-mono text-muted-foreground">{currentUser.oxid}</div>
                </div>
              </div>
              <div className="text-sm">
                <div className="flex justify-between py-2 border-b border-border/50">
                  <span className="text-muted-foreground">Projects</span>
                  <span className="font-medium">{currentUser.projects.length}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border/50">
                  <span className="text-muted-foreground">Profile Views</span>
                  <span className="font-medium">124</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-muted-foreground">Member Since</span>
                  <span className="font-medium">2025</span>
                </div>
              </div>
              <Button variant="outline" className="w-full text-xs h-8">Edit Profile</Button>
            </CardContent>
          </Card>

          <Card className="bg-primary text-primary-foreground border-0">
            <CardHeader>
              <CardTitle className="text-lg text-primary-foreground">Your OXID</CardTitle>
              <CardDescription className="text-primary-foreground/70">Unique Professional Identifier</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-mono font-bold tracking-widest text-center py-4 bg-primary-foreground/10 rounded-lg border border-primary-foreground/20">
                {currentUser.oxid}
              </div>
              <p className="text-xs text-center mt-4 text-primary-foreground/60">
                Include this ID on your documents for instant verification.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-bold font-serif">Your Verified Projects</h2>
          
          {currentUser.projects.length === 0 ? (
            <Card className="border-dashed py-12 flex flex-col items-center justify-center text-center">
              <div className="h-12 w-12 rounded-full bg-secondary flex items-center justify-center mb-4">
                <Plus className="h-6 w-6 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium">No projects added yet</h3>
              <p className="text-muted-foreground max-w-sm mt-2 mb-6">
                Start building your verified portfolio by adding your past work experiences and projects.
              </p>
              <Button onClick={() => setIsDialogOpen(true)}>Add Your First Project</Button>
            </Card>
          ) : (
            <div className="space-y-4">
              {currentUser.projects.map((project) => (
                <Card key={project.id} className="overflow-hidden group hover:border-primary/50 transition-colors">
                  <div className="flex flex-col sm:flex-row">
                    {project.imageUrl && (
                      <div className="sm:w-48 h-48 sm:h-auto shrink-0 bg-secondary/30">
                        <img src={project.imageUrl} alt={project.title} loading="lazy" decoding="async" onError={(e) => handleImgFallback(e)} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div className="flex-1 p-6">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <Badge variant="secondary" className="mb-2 text-xs">{project.category}</Badge>
                          <h3 className="text-xl font-bold">{project.title}</h3>
                        </div>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      
                      <p className="text-muted-foreground text-sm line-clamp-2 mb-4">
                        {project.description}
                      </p>
                      
                      <div className="flex items-center gap-4 text-xs text-muted-foreground font-mono">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatProjectDate(project.date)}
                        </span>
                        <span className="text-primary font-bold">OXID: {currentUser.oxid}</span>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
