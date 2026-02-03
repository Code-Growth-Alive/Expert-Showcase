import { useStore } from "@/lib/store";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { MapPin, BarChart3, Users, Zap, Filter } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";

export default function DonorDashboard() {
  const { currentUser } = useStore();
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [projects, setProjects] = useState<any[]>([
    {
      id: "1",
      title: "Nairobi Informal Settlements Upgrading",
      description: "Comprehensive upgrading program for informal settlements with community participation.",
      category: "Informal Settlement Upgrading",
      location: "Nairobi, Kenya",
      expert: "Dr. Elena Rostova",
      funding_target: "$500,000",
      funding_received: "$350,000",
      status: "in-progress",
      date: "2018-2020",
      impact: "5,000+ households upgraded",
    },
    {
      id: "2",
      title: "Lagos Affordable Housing Prototype",
      description: "Innovative low-cost housing using sustainable materials and modular construction.",
      category: "Housing",
      location: "Lagos, Nigeria",
      expert: "Marcus Chen",
      funding_target: "$200,000",
      funding_received: "$180,000",
      status: "in-progress",
      date: "2019-2020",
      impact: "200 units constructed",
    },
    {
      id: "3",
      title: "Smart Waste Management Pilot",
      description: "IoT-integrated waste collection system optimizing routes and reducing operational costs.",
      category: "Smart City",
      location: "Lagos, Nigeria",
      expert: "Marcus Chen",
      funding_target: "$150,000",
      funding_received: "$150,000",
      status: "completed",
      date: "2022",
      impact: "30% reduction in collection time",
    },
  ]);

  // Authentication and role checks removed
  // if (!currentUser) {
  //   setLocation("/login");
  //   return null;
  // }

  // if (currentUser.user_role !== "donor") {
  //   setLocation("/");
  //   return null;
  // }

  const filteredProjects = projects.filter((project: any) => {
    const matchesSearch = project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          project.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          project.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !filterCategory || project.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = Array.from(new Set(projects.map((p: any) => p.category)));

  const calculateFundingPercentage = (received: string, target: string) => {
    const recNum = parseInt(received.replace(/[^0-9]/g, ""));
    const tarNum = parseInt(target.replace(/[^0-9]/g, ""));
    return Math.min((recNum / tarNum) * 100, 100);
  };

  const totalProjects = projects.length;
  const completedProjects = projects.filter((p: any) => p.status === "completed").length;
  const totalFundingTarget = projects.reduce((sum: number, p: any) => {
    return sum + parseInt(p.funding_target.replace(/[^0-9]/g, ""));
  }, 0);

  return (
    <div className="container px-4 md:px-6 py-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-serif font-bold tracking-tight">Project Transparency Portal</h1>
          <p className="text-muted-foreground mt-1">Track impact, funding, and progress of verified urban development projects.</p>
        </div>
      </div>

      {/* Impact Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Total Projects
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{totalProjects}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Zap className="h-4 w-4" />
              Completed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{completedProjects}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Funded</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">${(totalFundingTarget / 1000000).toFixed(1)}M</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="h-4 w-4" />
              Expert Partners
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{Array.from(new Set(projects.map((p: any) => p.expert))).length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Search & Filter */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Search & Filter</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Input
              placeholder="Search by project name, location, or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full"
            />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Filter className="h-4 w-4" />
              <span className="text-sm font-medium">Category</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge
                variant={!filterCategory ? "default" : "outline"}
                className="cursor-pointer"
                onClick={() => setFilterCategory("")}
              >
                All Categories
              </Badge>
              {categories.map((cat) => (
                <Badge
                  key={cat}
                  variant={filterCategory === cat ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => setFilterCategory(cat)}
                >
                  {cat}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Projects Grid */}
      <div className="space-y-6">
        {filteredProjects.length > 0 ? (
          filteredProjects.map((project: any) => {
            const fundingPercent = calculateFundingPercentage(project.funding_received, project.funding_target);
            return (
              <Card key={project.id} className="hover:shadow-lg transition">
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-xl font-semibold">{project.title}</h3>
                        <Badge variant={project.status === "completed" ? "default" : "secondary"}>
                          {project.status === "completed" ? "Completed" : "In Progress"}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {project.location}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm">{project.description}</p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-sm font-medium mb-2">Project Category</h4>
                      <Badge variant="outline">{project.category}</Badge>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium mb-2">Lead Expert</h4>
                      <p className="text-sm">{project.expert}</p>
                    </div>
                  </div>

                  {/* Funding Progress */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-sm font-medium">Funding Progress</h4>
                      <span className="text-sm font-semibold">{fundingPercent.toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className="bg-green-600 h-2 rounded-full transition-all"
                        style={{ width: `${fundingPercent}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
                      <span>{project.funding_received} raised</span>
                      <span>Target: {project.funding_target}</span>
                    </div>
                  </div>

                  {/* Impact & Timeline */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-sm font-medium text-green-700 mb-1">Measured Impact</h4>
                      <p className="text-sm">{project.impact}</p>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground mb-1">Timeline</h4>
                      <p className="text-sm">{project.date}</p>
                    </div>
                  </div>

                  <Button variant="outline" className="w-full">
                    View Full Report
                  </Button>
                </CardContent>
              </Card>
            );
          })
        ) : (
          <Card>
            <CardContent className="text-center py-12">
              <p className="text-muted-foreground">No projects match your search criteria.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
