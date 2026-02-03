import React from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';

interface ProjectSuccessData {
  project: string;
  successProbability: number;
  complexity: number;
  timeline: string;
}

export function ProjectSuccessProbabilityChart({ data }: { data: ProjectSuccessData[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Project Success Probabilities</CardTitle>
        <CardDescription>Estimated success rate vs complexity</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="project" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="successProbability" fill="#3b82f6" name="Success %" />
            <Bar dataKey="complexity" fill="#f59e0b" name="Complexity" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

interface TeamPerformanceData {
  month: string;
  projectsCompleted: number;
  successRate: number;
  averageRating: number;
}

export function TeamPerformanceChart({ data }: { data: TeamPerformanceData[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Team Performance Metrics</CardTitle>
        <CardDescription>Performance over time</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Area
              type="monotone"
              dataKey="projectsCompleted"
              stackId="1"
              stroke="#3b82f6"
              fill="#3b82f6"
              name="Projects Completed"
            />
            <Area
              type="monotone"
              dataKey="successRate"
              stackId="2"
              stroke="#10b981"
              fill="#10b981"
              name="Success Rate %"
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

interface SuccessRateData {
  name: string;
  value: number;
  color: string;
}

export function SuccessRatePieChart({ data }: { data: SuccessRateData[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Project Outcomes Distribution</CardTitle>
        <CardDescription>Breakdown of completed vs ongoing projects</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={(entry) => `${entry.name}: ${entry.value}%`}
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

interface TimelineData {
  quarter: string;
  earnings: number;
  projects: number;
  teamSize: number;
}

export function TeamGrowthChart({ data }: { data: TimelineData[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Team Growth & Earnings Timeline</CardTitle>
        <CardDescription>Growth metrics over quarters</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="quarter" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip />
            <Legend />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="projects"
              stroke="#3b82f6"
              name="Active Projects"
              dot={{ fill: '#3b82f6' }}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="earnings"
              stroke="#10b981"
              name="Earnings ($K)"
              dot={{ fill: '#10b981' }}
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="teamSize"
              stroke="#f59e0b"
              name="Team Members"
              dot={{ fill: '#f59e0b' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

interface SkillDemandData {
  skill: string;
  demand: number;
  avgRate: number;
}

export function SkillDemandChart({ data }: { data: SkillDemandData[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Market Skill Demand</CardTitle>
        <CardDescription>Top skills by market demand and average rate</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="skill" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip />
            <Legend />
            <Bar yAxisId="left" dataKey="demand" fill="#3b82f6" name="Jobs Posted" />
            <Bar yAxisId="right" dataKey="avgRate" fill="#10b981" name="Avg Rate $/hr" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

interface CompetencyMatrixData {
  expert: string;
  urbanPlanning: number;
  engineering: number;
  sustainability: number;
  community: number;
}

export function CompetencyRadarChart({ data }: { data: CompetencyMatrixData[] }) {
  // This is a simplified competency view using a bar chart
  // For a full radar chart, you'd need recharts Radar component
  return (
    <Card>
      <CardHeader>
        <CardTitle>Team Competency Overview</CardTitle>
        <CardDescription>Skills distribution across team members</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="expert" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Legend />
            <Bar dataKey="urbanPlanning" stackId="a" fill="#3b82f6" name="Urban Planning" />
            <Bar dataKey="engineering" stackId="a" fill="#10b981" name="Engineering" />
            <Bar dataKey="sustainability" stackId="a" fill="#f59e0b" name="Sustainability" />
            <Bar dataKey="community" stackId="a" fill="#ef4444" name="Community Engagement" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

// Sample data generators
export function generateSampleProjectSuccessData(): ProjectSuccessData[] {
  return [
    { project: 'Settlement Upgrade', successProbability: 92, complexity: 8, timeline: '24 months' },
    { project: 'Housing Initiative', successProbability: 85, complexity: 7, timeline: '18 months' },
    { project: 'Smart Infrastructure', successProbability: 78, complexity: 9, timeline: '36 months' },
    { project: 'Community Center', successProbability: 88, complexity: 6, timeline: '12 months' },
    { project: 'Water System', successProbability: 81, complexity: 8, timeline: '30 months' },
  ];
}

export function generateSampleTeamPerformanceData(): TeamPerformanceData[] {
  return [
    { month: 'Jan', projectsCompleted: 2, successRate: 85, averageRating: 4.2 },
    { month: 'Feb', projectsCompleted: 3, successRate: 88, averageRating: 4.3 },
    { month: 'Mar', projectsCompleted: 2, successRate: 90, averageRating: 4.4 },
    { month: 'Apr', projectsCompleted: 4, successRate: 92, averageRating: 4.5 },
    { month: 'May', projectsCompleted: 3, successRate: 91, averageRating: 4.5 },
    { month: 'Jun', projectsCompleted: 5, successRate: 94, averageRating: 4.6 },
  ];
}

export function generateSampleSuccessRateData(): SuccessRateData[] {
  return [
    { name: 'Successfully Completed', value: 72, color: '#10b981' },
    { name: 'In Progress', value: 20, color: '#3b82f6' },
    { name: 'Pending Validation', value: 5, color: '#f59e0b' },
    { name: 'Needs Review', value: 3, color: '#ef4444' },
  ];
}

export function generateSampleTeamGrowthData(): TimelineData[] {
  return [
    { quarter: 'Q1 2023', earnings: 45, projects: 3, teamSize: 5 },
    { quarter: 'Q2 2023', earnings: 62, projects: 5, teamSize: 7 },
    { quarter: 'Q3 2023', earnings: 89, projects: 8, teamSize: 9 },
    { quarter: 'Q4 2023', earnings: 112, projects: 10, teamSize: 12 },
    { quarter: 'Q1 2024', earnings: 145, projects: 12, teamSize: 14 },
    { quarter: 'Q2 2024', earnings: 178, projects: 15, teamSize: 17 },
  ];
}

export function generateSampleSkillDemandData(): SkillDemandData[] {
  return [
    { skill: 'Urban Planning', demand: 45, avgRate: 120 },
    { skill: 'Civil Engineering', demand: 38, avgRate: 130 },
    { skill: 'Environmental Design', demand: 32, avgRate: 115 },
    { skill: 'Community Engagement', demand: 28, avgRate: 100 },
    { skill: 'GIS Mapping', demand: 25, avgRate: 95 },
    { skill: 'Sustainability', demand: 41, avgRate: 125 },
  ];
}

export function generateSampleCompetencyData(): CompetencyMatrixData[] {
  return [
    { expert: 'Dr. Elena R.', urbanPlanning: 95, engineering: 70, sustainability: 85, community: 90 },
    { expert: 'Marcus Chen', urbanPlanning: 80, engineering: 90, sustainability: 75, community: 70 },
    { expert: 'Sarah Johnson', urbanPlanning: 85, engineering: 65, sustainability: 95, community: 88 },
    { expert: 'Ahmed Hassan', urbanPlanning: 75, engineering: 85, sustainability: 80, community: 95 },
  ];
}
