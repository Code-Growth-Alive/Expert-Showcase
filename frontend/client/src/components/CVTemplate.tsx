import React from 'react';
import { format } from 'date-fns';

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

type Project = {
  id: string;
  title: string;
  description: string;
  category: string;
  date: string;
  skills: string[];
  imageUrl?: string;
};

type Education = { degree: string; institution: string; year: string };

type ExpertForCV = {
  name: string;
  title?: string;
  bio?: string;
  email?: string;
  location?: string;
  oxid?: string;
  projects: Project[];
  skills: string[];
  education: Education[];
};

type Props = {
  expert: ExpertForCV;
  template?: 'modern' | 'classic' | 'minimal';
};

export default function CVTemplate({ expert, template = 'modern' }: Props) {
  const projects = expert.projects ?? [];
  const skills = expert.skills ?? [];
  const education = expert.education ?? [];

  return (
    <div className={`w-[210mm] min-h-[297mm] bg-white p-12 ${template === 'classic' ? 'font-serif' : 'font-sans'}`}>
      <header className={`border-b-2 pb-8 mb-8 ${template === 'minimal' ? 'border-black' : 'border-gray-200'}`}>
        <div className="flex justify-between items-start">
          <div>
            <h1 className={`text-4xl font-bold uppercase tracking-tight text-gray-900 ${template === 'modern' ? 'text-slate-800' : ''}`}>{expert.name}</h1>
            <p className={`text-xl mt-2 ${template === 'modern' ? 'text-blue-700 font-medium' : 'text-gray-600 italic'}`}>{expert.title}</p>
          </div>
          <div className="text-right text-sm leading-relaxed text-gray-600">
            <p>{expert.email}</p>
            <p>{expert.location}</p>
            <div className="mt-2 inline-block bg-gray-100 px-3 py-1 rounded border border-gray-200">
              <span className="font-bold text-gray-900">OXID: {expert.oxid}</span>
            </div>
          </div>
        </div>
      </header>

      <section className="mb-8">
        <h2 className="text-sm font-bold uppercase tracking-widest mb-3 text-blue-700">Professional Profile</h2>
        <p className="text-sm leading-relaxed text-gray-700 text-justify">{expert.bio}</p>
      </section>

      <section className="mb-8">
        <h2 className="text-sm font-bold uppercase tracking-widest mb-6 text-blue-700">Verified Project History</h2>
        <div className="space-y-6">
          {projects.map((project: Project) => (
            <div key={project.id} className="relative pl-4 border-l-2 border-gray-200">
              <div className="flex justify-between items-baseline mb-1">
                <h3 className="font-bold text-gray-900">{project.title}</h3>
                <span className="text-xs font-mono text-gray-500">{formatProjectDate(project.date)}</span>
              </div>
              <div className="text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">{project.category}</div>
              <p className="text-sm text-gray-700 mb-2 leading-relaxed">{project.description}</p>
              <div className="flex flex-wrap gap-x-2 gap-y-1 text-xs text-gray-500 italic">Skills: {project.skills.join(', ')}</div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-2 gap-8">
        <section>
          <h2 className="text-sm font-bold uppercase tracking-widest mb-4 text-blue-700">Core Competencies</h2>
          <div className="flex flex-wrap gap-2">
            {skills.map((skill: string) => (
              <span key={skill} className="text-xs px-2 py-1 bg-blue-50 text-blue-800 rounded">{skill}</span>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-sm font-bold uppercase tracking-widest mb-4 text-blue-700">Education</h2>
          <div className="space-y-3">
            {education.map((edu, i) => (
              <div key={`${edu.degree}-${edu.institution}-${edu.year}-${i}`}>
                <div className="font-bold text-sm text-gray-900">{edu.degree}</div>
                <div className="text-xs text-gray-600">{edu.institution}, {edu.year}</div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <footer className="mt-12 pt-8 border-t border-gray-100 text-center">
        <p className="text-[10px] text-gray-400">Document verified by ExpertFolio. Authenticity can be checked using the OXID: {expert.oxid}</p>
      </footer>
    </div>
  );
}
