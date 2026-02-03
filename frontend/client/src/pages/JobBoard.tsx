import { useStore } from "@/lib/store";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Briefcase, Send, CheckCircle, Clock, MapPin, DollarSign, TrendingUp } from "lucide-react";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface JobPost {
  id: string;
  title: string;
  description: string;
  jobType: "opportunity" | "proposal" | "consulting";
  requiredSkills: string[];
  location: string;
  budgetMin?: string;
  budgetMax?: string;
  duration?: string;
  successProbability: "low" | "medium" | "high";
  validationStatus: "pending" | "validated" | "rejected";
  postedBy: string;
  postedAt: string;
  applicants?: number;
}

interface JobFormValues {
  title: string;
  description: string;
  jobType: "opportunity" | "proposal" | "consulting";
  requiredSkills: string;
  location: string;
  budgetMin: string;
  budgetMax: string;
  duration: string;
}

const SAMPLE_JOBS: JobPost[] = [
  {
    id: "job-1",
    title: "Urban Settlement Upgrading Project Lead",
    description: "Leading comprehensive settlement upgrading program with community engagement. Seeking experienced urban planner with GIS expertise.",
    jobType: "opportunity",
    requiredSkills: ["Urban Planning", "GIS Mapping", "Community Engagement", "Project Management"],
    location: "Nairobi, Kenya",
    budgetMin: "$15,000",
    budgetMax: "$25,000",
    duration: "6-8 months",
    successProbability: "high",
    validationStatus: "validated",
    postedBy: "City Planning Authority",
    postedAt: "2025-12-20",
    applicants: 3,
  },
  {
    id: "job-2",
    title: "Sustainable Housing Design Consultant",
    description: "Design sustainable, affordable housing units using eco-friendly materials and innovative construction techniques.",
    jobType: "consulting",
    requiredSkills: ["Architectural Design", "Sustainability", "BIM", "Building Code Compliance"],
    location: "Lagos, Nigeria",
    budgetMin: "$8,000",
    budgetMax: "$15,000",
    duration: "3-4 months",
    successProbability: "medium",
    validationStatus: "validated",
    postedBy: "Housing Development NGO",
    postedAt: "2025-12-18",
    applicants: 5,
  },
  {
    id: "job-3",
    title: "Smart City IoT Infrastructure Proposal",
    description: "Submit proposal for implementing IoT-based waste management and smart city infrastructure. Looking for innovative solutions.",
    jobType: "proposal",
    requiredSkills: ["IoT Development", "Data Analytics", "Smart City Systems", "Integration"],
    location: "Remote",
    budgetMin: "$20,000",
    budgetMax: "$40,000",
    duration: "4-6 months",
    successProbability: "medium",
    validationStatus: "pending",
    postedBy: "Tech Innovation Lab",
    postedAt: "2025-12-15",
  },
];

export default function JobBoard() {
  const { currentUser } = useStore();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [jobs, setJobs] = useState<JobPost[]>(SAMPLE_JOBS);
  const [isPostingDialog, setIsPostingDialog] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedJobType, setSelectedJobType] = useState<"all" | "opportunity" | "proposal" | "consulting">("all");
  const [selectedJob, setSelectedJob] = useState<JobPost | null>(null);
  const [isApplyingDialog, setIsApplyingDialog] = useState(false);
  const [applicationProposal, setApplicationProposal] = useState("");

  const { register, handleSubmit, reset, formState: { errors } } = useForm<JobFormValues>();

  if (!currentUser) {
    setLocation("/login");
    return null;
  }

  const onPostJob = async (data: JobFormValues) => {
    try {
      const newJob: JobPost = {
        id: `job-${Date.now()}`,
        title: data.title,
        description: data.description,
        jobType: data.jobType,
        requiredSkills: data.requiredSkills.split(",").map(s => s.trim()).filter(Boolean),
        location: data.location,
        budgetMin: data.budgetMin,
        budgetMax: data.budgetMax,
        duration: data.duration,
        successProbability: "medium",
        validationStatus: "pending",
        postedBy: currentUser.name,
        postedAt: new Date().toISOString().split("T")[0],
      };
      setJobs([newJob, ...jobs]);
      toast({
        title: "Job Posted",
        description: "Your job posting is pending validation by the network.",
      });
      setIsPostingDialog(false);
      reset();
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Failed to post job",
        description: "Please try again",
      });
    }
  };

  const onApplyToJob = async () => {
    if (!selectedJob) return;
    try {
      // In a real app, this would call an API
      toast({
        title: "Application Submitted",
        description: `Your application to "${selectedJob.title}" has been submitted.`,
      });
      setIsApplyingDialog(false);
      setApplicationProposal("");
      setSelectedJob(null);
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Failed to submit application",
        description: "Please try again",
      });
    }
  };

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          job.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          job.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedJobType === "all" || job.jobType === selectedJobType;
    return matchesSearch && matchesType;
  });

  const successProbabilityColors = {
    low: "bg-red-100 text-red-800",
    medium: "bg-yellow-100 text-yellow-800",
    high: "bg-green-100 text-green-800",
  };

  const jobTypeConfig = {
    opportunity: { icon: "🏢", label: "Opportunity" },
    proposal: { icon: "📝", label: "Proposal Request" },
    consulting: { icon: "🎯", label: "Consulting" },
  };

  return (
    <div className="container px-4 md:px-6 py-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-serif font-bold tracking-tight">Marketplace & Job Board</h1>
          <p className="text-muted-foreground mt-1">Post opportunities, respond to proposals, and collaborate on urban development projects.</p>
        </div>
        <Dialog open={isPostingDialog} onOpenChange={setIsPostingDialog}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Plus className="mr-2 h-4 w-4" />
              Post Opportunity
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Post New Opportunity</DialogTitle>
              <DialogDescription>
                Create a new job opportunity or project proposal for the marketplace
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onPostJob)} className="space-y-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="title">Opportunity Title</Label>
                <Input id="title" {...register("title", { required: true })} placeholder="e.g. Urban Settlement Upgrading Lead" />
                {errors.title && <span className="text-destructive text-xs">Required</span>}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="jobType">Type of Opportunity</Label>
                <select
                  {...register("jobType", { required: true })}
                  className="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="opportunity">Job Opportunity</option>
                  <option value="proposal">Proposal Request</option>
                  <option value="consulting">Consulting Engagement</option>
                </select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" {...register("description", { required: true })} placeholder="Describe the opportunity, requirements, and expected outcomes..." rows={4} />
                {errors.description && <span className="text-destructive text-xs">Required</span>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="budgetMin">Budget Min ($)</Label>
                  <Input id="budgetMin" {...register("budgetMin")} placeholder="e.g. 10000" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="budgetMax">Budget Max ($)</Label>
                  <Input id="budgetMax" {...register("budgetMax")} placeholder="e.g. 25000" />
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="location">Location</Label>
                <Input id="location" {...register("location", { required: true })} placeholder="e.g. Nairobi, Kenya or Remote" />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="duration">Expected Duration</Label>
                <Input id="duration" {...register("duration")} placeholder="e.g. 6-8 months" />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="requiredSkills">Required Skills (comma-separated)</Label>
                <Input id="requiredSkills" {...register("requiredSkills", { required: true })} placeholder="e.g. Urban Planning, GIS, Community Engagement" />
              </div>

              <DialogFooter>
                <Button type="submit" className="w-full">Post Opportunity</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search and Filter */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Search & Filter</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            placeholder="Search by title, skills, or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full"
          />
          <div className="flex gap-2 flex-wrap">
            {(["all", "opportunity", "proposal", "consulting"] as const).map((type) => (
              <Button
                key={type}
                variant={selectedJobType === type ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedJobType(type)}
              >
                {type === "all" ? "All Types" : jobTypeConfig[type].label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Job Listings */}
      <Tabs defaultValue="browse" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="browse">
            <Briefcase className="mr-2 h-4 w-4" />
            Browse Opportunities
          </TabsTrigger>
          <TabsTrigger value="my-posts">
            <Send className="mr-2 h-4 w-4" />
            My Postings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="browse" className="space-y-4">
          {filteredJobs.length > 0 ? (
            filteredJobs.map((job) => (
              <Card key={job.id} className="hover:shadow-lg transition">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-2xl">{jobTypeConfig[job.jobType].icon}</span>
                        <div>
                          <h3 className="text-xl font-semibold">{job.title}</h3>
                          <p className="text-sm text-muted-foreground">{job.postedBy} • {job.postedAt}</p>
                        </div>
                      </div>
                    </div>
                    <Badge
                      className={`capitalize ${
                        job.validationStatus === "validated"
                          ? "bg-green-100 text-green-800"
                          : job.validationStatus === "rejected"
                          ? "bg-red-100 text-red-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {job.validationStatus}
                    </Badge>
                  </div>

                  <p className="text-sm mb-4 line-clamp-2">{job.description}</p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{job.location}</span>
                    </div>
                    {job.budgetMin && job.budgetMax && (
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">{job.budgetMin} - {job.budgetMax}</span>
                      </div>
                    )}
                    {job.duration && (
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{job.duration}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-muted-foreground" />
                      <span className={`text-sm font-medium px-2 py-1 rounded ${successProbabilityColors[job.successProbability]}`}>
                        {job.successProbability.charAt(0).toUpperCase() + job.successProbability.slice(1)} Success Rate
                      </span>
                    </div>
                  </div>

                  <div className="mb-4">
                    <p className="text-xs font-semibold text-muted-foreground mb-2">Required Skills:</p>
                    <div className="flex flex-wrap gap-1">
                      {job.requiredSkills.map((skill) => (
                        <Badge key={skill} variant="secondary" className="text-xs">{skill}</Badge>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => {
                        setSelectedJob(job);
                        setIsApplyingDialog(true);
                      }}
                    >
                      Apply Now
                    </Button>
                    <Button variant="outline" size="sm">
                      Save for Later
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-muted-foreground">No opportunities match your search. Try different keywords or filters.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="my-posts" className="space-y-4">
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground mb-4">You haven't posted any opportunities yet.</p>
              <Button onClick={() => setIsPostingDialog(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Post Your First Opportunity
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Application Dialog */}
      <Dialog open={isApplyingDialog} onOpenChange={setIsApplyingDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Apply to Opportunity</DialogTitle>
            <DialogDescription>
              Submit your proposal for: <span className="font-semibold">{selectedJob?.title}</span>
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="proposal">Your Proposal</Label>
              <Textarea
                id="proposal"
                placeholder="Explain why you're a great fit for this opportunity, your approach, and estimated timeline..."
                rows={6}
                value={applicationProposal}
                onChange={(e) => setApplicationProposal(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsApplyingDialog(false)}>
              Cancel
            </Button>
            <Button onClick={onApplyToJob} disabled={!applicationProposal.trim()}>
              <Send className="mr-2 h-4 w-4" />
              Submit Application
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
