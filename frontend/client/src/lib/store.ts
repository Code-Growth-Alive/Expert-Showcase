import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiRequest } from './queryClient';

export interface Project {
  id: string;
  title: string;
  description: string;
  category: string;
  date: string;
  skills: string[];
  imageUrl?: string;
}

export interface Education {
  degree: string;
  institution: string;
  year: string;
}

export interface Expert {
  id: string;
  oxid: string;
  name: string;
  title: string;
  bio: string;
  email: string;
  location: string;
  avatar: string;
  skills: string[];
  education: Education[];
  projects: Project[];
  user_role?: "expert" | "company" | "donor";
  certification_status?: "pending" | "certified" | "rejected";
}

export interface JobPost {
  id: string;
  posted_by: string;
  title: string;
  description: string;
  job_type: "opportunity" | "proposal" | "consulting";
  required_skills?: string[];
  location: string;
  budget_min?: string;
  budget_max?: string;
  duration?: string;
  status: "open" | "in-progress" | "closed" | "completed";
  success_probability: "low" | "medium" | "high";
  validation_status: "pending" | "validated" | "rejected";
  created_at: string;
  updated_at?: string;
}

export interface JobApplication {
  id: string;
  job_id: string;
  applicant_id: string;
  status: "pending" | "accepted" | "rejected" | "withdrawn";
  proposal?: string;
  hourly_rate?: string;
  estimated_hours?: string;
  created_at: string;
  responded_at?: string;
}

export interface TeamPerformance {
  expert_id: string;
  completed_projects: number;
  success_rate: number;
  average_rating: number;
  total_earnings: number;
  accreditation_badges?: string[];
  last_updated: string;
}

interface AppState {
  currentUser: Expert | null;
  experts: Expert[];
  jobs: JobPost[];
  jobApplications: JobApplication[];
  teamPerformance: TeamPerformance | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  register: (name: string, email: string, title: string, password: string, user_role?: string) => Promise<void>;
  addProject: (project: Omit<Project, 'id'>) => Promise<void>;
  updateExpert: (data: Partial<Expert>) => Promise<void>;
  getExpert: (oxid: string) => Promise<Expert | undefined>;
  syncWithServer: () => Promise<void>;
  uploadAvatar: (file: File) => Promise<string>;
  postJob: (job: Omit<JobPost, 'id' | 'created_at'>) => Promise<void>;
  fetchJobs: () => Promise<void>;
  applyToJob: (jobId: string, application: Omit<JobApplication, 'id' | 'created_at'>) => Promise<void>;
  fetchApplications: () => Promise<void>;
  fetchTeamPerformance: () => Promise<void>;
}

// Seed data with African Urban Development Context (fallback)
const SEED_EXPERTS: Expert[] = [
  {
    id: '1',
    oxid: 'OX-839210',
    name: 'Dr. Elena Rostova',
    title: 'Senior Urban Planner',
    bio: 'Specializing in sustainable urban infrastructure and informal settlement upgrading in East African metropolises.',
    email: 'elena@example.com',
    location: 'Nairobi, Kenya',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200&h=200',
    skills: ['Urban Planning', 'GIS Mapping', 'Policy Development', 'Community Engagement'],
    education: [
      { degree: 'Ph.D. Urban Development', institution: 'University of Nairobi', year: '2015' },
      { degree: 'M.Sc. Civil Engineering', institution: 'TU Munich', year: '2010' }
    ],
    projects: [
      {
        id: 'proj-elena-1',
        title: 'Nairobi Informal Settlements Upgrading',
        description: 'Led baseline surveys and participatory design for upgrading informal settlements in Nairobi, coordinating with community groups and local authorities.',
        category: 'Informal Settlement Upgrading',
        date: '2018-2020',
        skills: ['Community Engagement', 'GIS Mapping', 'Stakeholder Coordination'],
        imageUrl: 'https://images.unsplash.com/photo-1503424886302-7a00b1f8c9f3?auto=format&fit=crop&q=80&w=800&h=450'
      },
      {
        id: 'proj-elena-2',
        title: 'Flood-Resilient Drainage Design',
        description: 'Designed climate-resilient drainage solutions integrated with informal settlement upgrading to reduce flood risk.',
        category: 'Infrastructure',
        date: '2021',
        skills: ['Urban Planning', 'Hydrology', 'Policy Development'],
        imageUrl: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&q=80&w=800&h=450'
      }
    ]
  },
  {
    id: '2',
    oxid: 'OX-294812',
    name: 'Marcus Chen',
    title: 'Smart City Architect',
    bio: 'Architect focused on affordable housing solutions and smart city integration in West Africa.',
    email: 'marcus@example.com',
    location: 'Lagos, Nigeria',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200&h=200',
    skills: ['Architectural Design', 'BIM', 'Sustainable Materials', 'Housing Policy'],
    education: [
      { degree: 'M.Arch', institution: 'University of Lagos', year: '2016' }
    ],
    projects: [
      {
        id: 'proj-marcus-1',
        title: 'Lagos Affordable Housing Prototype',
        description: 'Prototype for low-cost housing units using sustainable materials and modular construction techniques.',
        category: 'Housing',
        date: '2019-2020',
        skills: ['BIM', 'Sustainable Materials', 'Design'],
        imageUrl: 'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&q=80&w=800&h=450'
      },
      {
        id: 'proj-marcus-2',
        title: 'Smart Waste Management Pilot',
        description: 'Integrated sensors and analytics to optimize waste collection routes and reduce operational costs in Lagos.',
        category: 'Smart City',
        date: '2022',
        skills: ['IoT', 'Data Analysis', 'Systems Integration'],
        imageUrl: 'https://images.unsplash.com/photo-1533743983669-94fa6f6aff19?auto=format&fit=crop&q=80&w=800&h=450'
      }
    ]
  }
];

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      experts: SEED_EXPERTS,
      jobs: [],
      jobApplications: [],
      teamPerformance: null,

          login: async (email: string, password: string) => {
        try {
          const res = await apiRequest('POST', '/api/auth/login', { email, password });
          const expert = await res.json();
          set({ currentUser: expert });
          // refresh experts list
          const expRes = await fetch('/api/experts', { credentials: 'include' });
          if (expRes.ok) {
            set({ experts: await expRes.json() });
          }
          return true;
        } catch (err) {
          return false;
        }
      },

      logout: async () => {
        try {
          await apiRequest('POST', '/api/auth/logout');
        } catch (_) {
          // ignore
        }
        set({ currentUser: null });
      },

      register: async (name: string, email: string, title: string, password: string, user_role: string = "expert") => {
        try {
          const res = await apiRequest('POST', '/api/auth/register', { name, email, title, password, user_role });
          const expert = await res.json();
          set((state) => ({ experts: [...state.experts, expert], currentUser: expert }));
        } catch (err: any) {
          throw new Error(err?.message || 'Registration failed');
        }
      },

      addProject: async (projectData: Omit<Project, 'id'>) => {
        const res = await apiRequest('POST', '/api/experts/me/projects', projectData);
        const project = await res.json();
        const currentUser = get().currentUser;
        if (!currentUser) return;

        set((state) => {
          const updatedUser = { ...currentUser, projects: [project, ...currentUser.projects] };
          const updatedExperts = state.experts.map((e) => (e.id === currentUser.id ? updatedUser : e));
          return { currentUser: updatedUser, experts: updatedExperts };
        });
      },

      updateProject: async (projectId: string, updates: Partial<Project>) => {
        const res = await apiRequest('PUT', `/api/experts/me/projects/${projectId}`, updates);
        if (!res.ok) throw new Error('Update failed');
        const project = await res.json();
        const currentUser = get().currentUser;
        if (!currentUser) return;
        set((state) => {
          const updatedUser = { ...currentUser, projects: currentUser.projects.map((p) => p.id === projectId ? project : p) };
          const updatedExperts = state.experts.map((e) => (e.id === currentUser.id ? updatedUser : e));
          return { currentUser: updatedUser, experts: updatedExperts };
        });
      },

      deleteProject: async (projectId: string) => {
        const res = await apiRequest('DELETE', `/api/experts/me/projects/${projectId}`);
        if (res.status === 404) throw new Error('Not found');
        if (res.status === 401) throw new Error('Not authenticated');
        if (!res.ok && res.status !== 204) throw new Error('Delete failed');
        const currentUser = get().currentUser;
        if (!currentUser) return;
        set((state) => {
          const updatedUser = { ...currentUser, projects: currentUser.projects.filter((p) => p.id !== projectId) };
          const updatedExperts = state.experts.map((e) => (e.id === currentUser.id ? updatedUser : e));
          return { currentUser: updatedUser, experts: updatedExperts };
        });
      },

      uploadAvatar: async (file: File) => {
        const fd = new FormData();
        fd.append('avatar', file);
        const res = await fetch('/api/experts/me/avatar', { method: 'POST', body: fd, credentials: 'include' });
        if (!res.ok) throw new Error('Upload failed');
        const json = await res.json();
        const url = json.url as string;
        set((state) => {
          if (!state.currentUser) return state;
          const updatedUser = { ...state.currentUser, avatar: url };
          const updatedExperts = state.experts.map((e) => (e.id === state.currentUser!.id ? updatedUser : e));
          return { currentUser: updatedUser, experts: updatedExperts };
        });
        return url;
      },

      uploadProjectImage: async (file: File) => {
        const fd = new FormData();
        fd.append('image', file);
        const res = await fetch('/api/experts/me/project-image', { method: 'POST', body: fd, credentials: 'include' });
        if (!res.ok) throw new Error('Upload failed');
        const json = await res.json();
        return json.url as string;
      },

      updateExpert: async (data: Partial<Expert>) => {
        const res = await apiRequest('PUT', '/api/experts/me', data);
        const updated = await res.json();
        set((state) => ({
          currentUser: updated,
          experts: state.experts.map((e) => (e.id === updated.id ? updated : e)),
        }));
      },

      getExpert: async (oxid: string) => {
        const local = get().experts.find((e) => e.oxid === oxid);
        if (local) return local;
        try {
          const res = await fetch(`/api/experts/${oxid}`, { credentials: 'include' });
          if (!res.ok) return undefined;
          const remote = await res.json();
          set((state) => ({ experts: [...state.experts, remote] }));
          return remote;
        } catch (err) {
          return undefined;
        }
      },

      syncWithServer: async () => {
        try {
          const meRes = await fetch('/api/me', { credentials: 'include' });
          if (meRes.ok) {
            const me = await meRes.json();
            if (me) set({ currentUser: me });
          }

          const expRes = await fetch('/api/experts', { credentials: 'include' });
          if (expRes.ok) {
            set({ experts: await expRes.json() });
          }
        } catch (err) {
          // ignore sync errors for now
        }
      },

      postJob: async (job: Omit<JobPost, 'id' | 'created_at'>) => {
        try {
          const res = await apiRequest('POST', '/api/jobs', {
            ...job,
            required_skills: job.required_skills || [],
          });
          const newJob = await res.json();
          set((state) => ({ jobs: [newJob, ...state.jobs] }));
        } catch (err: any) {
          throw new Error(err?.message || 'Failed to post job');
        }
      },

      fetchJobs: async () => {
        try {
          const res = await fetch('/api/jobs', { credentials: 'include' });
          if (res.ok) {
            const jobs = await res.json();
            set({ jobs });
          }
        } catch (err) {
          // ignore fetch errors
        }
      },

      applyToJob: async (jobId: string, application: Omit<JobApplication, 'id' | 'created_at'>) => {
        try {
          const res = await apiRequest('POST', `/api/jobs/${jobId}/apply`, application);
          const newApplication = await res.json();
          set((state) => ({ jobApplications: [...state.jobApplications, newApplication] }));
        } catch (err: any) {
          throw new Error(err?.message || 'Failed to submit application');
        }
      },

      fetchApplications: async () => {
        try {
          const res = await fetch('/api/me/applications', { credentials: 'include' });
          if (res.ok) {
            const applications = await res.json();
            set({ jobApplications: applications });
          }
        } catch (err) {
          // ignore fetch errors
        }
      },

      fetchTeamPerformance: async () => {
        try {
          const res = await fetch('/api/me/performance', { credentials: 'include' });
          if (res.ok) {
            const performance = await res.json();
            set({ teamPerformance: performance });
          }
        } catch (err) {
          // ignore fetch errors
        }
      },
    }),
    {
      name: 'urban-track-ai-storage',
    },
  ),
);
