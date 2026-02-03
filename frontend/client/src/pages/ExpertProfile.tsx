import { useEffect, useState } from "react";
import { useStore, Project } from "@/lib/store";
import { useParams } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, MapPin, Mail, Award, Layers, Download, Edit2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { handleImgFallback } from "@/lib/images";
import { useToast } from "@/hooks/use-toast";

export default function ExpertProfile() {
  const { oxid } = useParams();
  const getExpert = useStore((s) => s.getExpert);
  const [expert, setExpert] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!oxid) {
        setExpert(null);
        setLoading(false);
        return;
      }
      const e = await getExpert(oxid);
      if (mounted) {
        setExpert(e ?? null);
        setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [oxid, getExpert]);

  const [isDownloading, setIsDownloading] = useState(false);
  const { toast } = useToast();
  const { updateExpert, currentUser } = useStore();

  const [editing, setEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    title: '',
    bio: '',
    location: '',
    avatar: '',
    skills: '',
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedPreview, setSelectedPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const { uploadAvatar } = useStore();

  const isOwner = expert?.id === currentUser?.id;

  useEffect(() => {
    if (!expert) return;
    setForm({
      name: expert.name ?? '',
      title: expert.title ?? '',
      bio: expert.bio ?? '',
      location: expert.location ?? '',
      avatar: expert.avatar ?? '',
      skills: Array.isArray(expert.skills) ? expert.skills.join(', ') : (expert.skills ?? ''),
    });
  }, [expert]);

  const downloadCV = async () => {
    if (!expert) return;
    setIsDownloading(true);
    try {
      const res = await apiRequest('GET', `/api/experts/${expert.oxid}/cv`);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${expert.name.replace(/\s+/g, '_')}_CV.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to download CV', err);
    } finally {
      setIsDownloading(false);
    }
  };

  const onSubmit = async (e: any) => {
    e.preventDefault();
    if (!isOwner) return;
    setIsSubmitting(true);
    try {
      await updateExpert({
        name: form.name,
        title: form.title,
        bio: form.bio,
        location: form.location,
        avatar: form.avatar,
        skills: form.skills.split(',').map((s: string) => s.trim()).filter(Boolean),
      });
      toast({ title: 'Profile updated', description: 'Your profile was successfully updated.' });
      setEditing(false);
    } catch (err) {
      console.error(err);
      toast({ title: 'Update failed', description: 'Unable to update profile.' });
    } finally {
      setIsSubmitting(false);
    }
  };


  if (loading) {
    return (
      <div className="container py-20 text-center">Loading...</div>
    );
  }

  if (!expert) {
    return (
      <div className="container py-20 text-center">
        <h1 className="text-2xl font-serif font-bold">Expert Not Found</h1>
        <p className="text-muted-foreground mt-2">The OXID you are looking for does not exist.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary/10 pb-20">
      {/* Header Profile Section */}
      <div className="bg-background border-b shadow-sm">
        <div className="container px-4 md:px-6 py-12">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="w-32 h-32 md:w-48 md:h-48 rounded-xl overflow-hidden border-4 border-background shadow-lg shrink-0">
              <img 
                src={expert.avatar} 
                alt={expert.name} 
                data-name={expert.name}
                loading="lazy"
                decoding="async"
                onError={(e) => handleImgFallback(e)}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground">
                    {expert.name}
                  </h1>
                  <p className="text-xl text-primary font-medium mt-1">{expert.title}</p>
                </div>
                <div className="flex flex-col items-end">
                  <Badge variant="outline" className="px-3 py-1 text-sm border-accent text-accent-foreground bg-accent font-mono tracking-wider">
                    {expert.oxid}
                  </Badge>
                  <span className="text-xs text-muted-foreground mt-1">Verified Expert ID</span>
                  <div className="mt-3 flex gap-2 items-center">
                    <Button variant="ghost" size="sm" onClick={downloadCV} disabled={isDownloading}>
                      <Download className="mr-2 h-4 w-4" /> {isDownloading ? 'Downloading...' : 'Download CV'}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => window.open(`/api/experts/${expert.oxid}/cv`, '_blank') }>
                      Preview CV
                    </Button>
                    {isOwner && (
                      <div className="ml-2">
                        <Button variant="secondary" size="sm" onClick={() => setEditing(!editing)}>
                          <Edit2 className="mr-2 h-4 w-4" /> {editing ? 'Cancel' : 'Edit Profile'}
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {!editing ? (
                <p className="text-muted-foreground max-w-2xl leading-relaxed text-balance">
                  {expert.bio}
                </p>
              ) : (
                <form onSubmit={onSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">Full name</label>
                      <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Title</label>
                      <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium">Bio</label>
                    <Textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">Location</label>
                      <Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Avatar URL</label>
                      <Input value={form.avatar} onChange={(e) => setForm({ ...form, avatar: e.target.value })} />                    <div className="mt-2 flex items-center gap-3">
                      <input
                        id="avatar-file"
                        data-testid="avatar-file"
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          setSelectedFile(f);
                          setSelectedPreview(URL.createObjectURL(f));
                        }}
                      />
                      {selectedPreview && (
                        <img src={selectedPreview} alt="preview" loading="lazy" onError={(e) => handleImgFallback(e)} className="h-12 w-12 rounded" />
                      )}
                      <Button
                        size="sm"
                        onClick={async () => {
                          if (!selectedFile) return;
                          setUploading(true);
                          try {
                            const url = await uploadAvatar(selectedFile);
                            setForm((s) => ({ ...s, avatar: url }));
                            toast({ title: 'Avatar uploaded', description: 'Avatar uploaded and applied to profile.' });
                          } catch (err) {
                            toast({ title: 'Upload failed', description: 'Unable to upload avatar.' });
                          } finally {
                            setUploading(false);
                          }
                        }}
                      >
                        Upload
                      </Button>
                    </div>                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium">Skills (comma separated)</label>
                    <Input value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} />
                  </div>

                  <div className="flex gap-2">
                    <Button type="submit" disabled={isSubmitting}>
                      Save
                    </Button>
                    <Button type="button" variant="ghost" onClick={() => setEditing(false)}>
                      <X className="mr-2 h-4 w-4" /> Cancel
                    </Button>
                  </div>
                </form>
              )}

              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground pt-2">
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" />
                  {expert.location}
                </div>
                <div className="flex items-center gap-1.5">
                  <Mail className="h-4 w-4" />
                  {expert.email}
                </div>
                {expert.education.length > 0 && (
                  <div className="flex items-center gap-1.5">
                    <Award className="h-4 w-4" />
                    {expert.education[0].degree}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {expert.skills.map((skill: string) => (
                  <Badge key={skill} variant="secondary" className="px-3">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Projects Section */}
      <div className="container px-4 md:px-6 py-12">
        <div className="flex items-center gap-3 mb-8">
          <Layers className="h-6 w-6 text-primary" />
          <h2 className="text-2xl font-serif font-bold">Project History</h2>
          <Badge variant="secondary" className="ml-2 rounded-full h-6 w-6 p-0 flex items-center justify-center">
            {expert.projects.length}
          </Badge>
        </div>

        <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
          {expert.projects.map((project: Project, index: number) => (
            <div key={project.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
              
              {/* Timeline Dot */}
              <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-background bg-accent text-accent-foreground shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 absolute left-0 md:left-1/2 transform -translate-x-1/2 z-10">
                <span className="text-xs font-bold">{index + 1}</span>
              </div>

              {/* Card */}
              <Card className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] ml-auto md:mx-0 shadow-md hover:shadow-lg transition-shadow border-primary/5">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <Badge variant="outline" className="mb-2 text-xs font-normal text-muted-foreground">
                        {project.category}
                      </Badge>
                      <CardTitle className="text-xl font-bold">{project.title}</CardTitle>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <div className="text-sm font-mono text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(project.date).getFullYear()}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {project.description}
                  </p>
                  
                  {project.imageUrl && (
                    <div className="rounded-md overflow-hidden aspect-video w-full bg-secondary/20">
                      <img 
                        src={project.imageUrl} 
                        alt={project.title} 
                        loading="lazy"
                        decoding="async"
                        onError={(e) => handleImgFallback(e)}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 pt-2 border-t border-dashed">
                    {project.skills.map(skill => (
                      <span key={skill} className="text-xs font-medium text-primary bg-primary/5 px-2 py-1 rounded">
                        {skill}
                      </span>
                    ))}
                  </div>
                  
                  <div className="pt-2 text-[10px] text-muted-foreground font-mono uppercase tracking-widest text-right">
                    Verified ID: {expert.oxid}
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
