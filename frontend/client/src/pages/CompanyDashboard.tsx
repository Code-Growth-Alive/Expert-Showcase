import { useStore } from "@/lib/store";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, Users, Briefcase, Clock, CheckCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface MissionFormValues {
  title: string;
  description: string;
  required_skills: string;
  location: string;
  budget?: string;
}

export default function CompanyDashboard() {
  const { currentUser } = useStore();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [missions, setMissions] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm<MissionFormValues>();

  // Authentication and role checks removed
  // if (!currentUser) {
  //   setLocation("/login");
  //   return null;
  // }

  // if (currentUser.user_role !== "company") {
  //   setLocation("/");
  //   return null;
  // }

  const onSubmit = async (data: MissionFormValues) => {
    try {
      const newMission = {
        id: Math.random().toString(36),
        title: data.title,
        description: data.description,
        required_skills: data.required_skills.split(',').map(s => s.trim()),
        location: data.location,
        budget: data.budget,
        status: "open",
        applicants: 0,
      };
      setMissions([...missions, newMission]);
      toast({
        title: "Mission Posted",
        description: "Your mission is now live and visible to certified experts.",
      });
      setIsDialogOpen(false);
      reset();
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Failed to post mission",
        description: "Please try again",
      });
    }
  };

  return (
    <div className="container px-4 md:px-6 py-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-serif font-bold tracking-tight">Firm Dashboard</h1>
          <p className="text-muted-foreground mt-1">Recruit certified experts and manage missions.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Plus className="mr-2 h-4 w-4" />
              Post Mission
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[550px]">
            <DialogHeader>
              <DialogTitle>Post a New Mission</DialogTitle>
              <DialogDescription>
                Define the mission requirements and required skills. Certified experts will be able to apply.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="title">Mission Title</Label>
                <Input id="title" {...register("title", { required: true })} placeholder="e.g. Urban Resilience Assessment" />
                {errors.title && <span className="text-destructive text-xs">Required</span>}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" {...register("description", { required: true })} placeholder="Detailed description of the mission..." />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="required_skills">Required Skills (comma-separated)</Label>
                <Input id="required_skills" {...register("required_skills", { required: true })} placeholder="e.g. Urban Planning, GIS, Community Engagement" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="location">Location</Label>
                  <Input id="location" {...register("location", { required: true })} placeholder="e.g. Lagos, Nigeria" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="budget">Budget (Optional)</Label>
                  <Input id="budget" {...register("budget")} placeholder="e.g. $50,000" />
                </div>
              </div>

              <DialogFooter>
                <Button type="submit" className="w-full">Post Mission</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Company Info */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>{currentUser.name}</CardTitle>
          <CardDescription>Verified Recruiting Partner</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm">{currentUser.bio || "No description added yet."}</p>
          <Button variant="outline" onClick={() => setLocation("/profile")}>
            Edit Profile
          </Button>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Briefcase className="h-4 w-4" />
              Active Missions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{missions.filter((m: any) => m.status === "open").length}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="h-4 w-4" />
              Total Applications
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{applications.length}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              Hired Experts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{applications.filter((a: any) => a.status === "accepted").length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Missions */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Active Missions</CardTitle>
          <CardDescription>Your posted missions and applications</CardDescription>
        </CardHeader>
        <CardContent>
          {missions.length > 0 ? (
            <div className="space-y-4">
              {missions.map((mission: any) => (
                <div key={mission.id} className="border rounded-lg p-4 hover:bg-muted/50 transition">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h3 className="font-semibold">{mission.title}</h3>
                      <p className="text-sm text-muted-foreground">{mission.location}</p>
                    </div>
                    <Badge variant={mission.status === "open" ? "default" : "secondary"}>
                      {mission.status === "open" ? "Open" : "Closed"}
                    </Badge>
                  </div>
                  <p className="text-sm mb-3">{mission.description}</p>
                  {mission.required_skills.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {mission.required_skills.map((skill: string) => (
                        <Badge key={skill} variant="outline" className="text-xs">{skill}</Badge>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{mission.applicants || 0} applications</span>
                    {mission.budget && <span className="font-medium">{mission.budget}</span>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">No missions posted yet. Create your first mission to start recruiting.</p>
          )}
        </CardContent>
      </Card>

      {/* Applications */}
      <Card>
        <CardHeader>
          <CardTitle>Expert Applications</CardTitle>
          <CardDescription>Review and manage expert applications</CardDescription>
        </CardHeader>
        <CardContent>
          {applications.length > 0 ? (
            <div className="space-y-3">
              {applications.map((app: any) => (
                <div key={app.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-sm">{app.expert_name}</p>
                    <p className="text-xs text-muted-foreground">{app.mission_title}</p>
                  </div>
                  <Badge variant={app.status === "pending" ? "outline" : "default"}>
                    {app.status === "pending" ? "Pending" : "Accepted"}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">No applications yet. Applications from certified experts will appear here.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
