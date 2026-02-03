import React, { useState } from 'react';
import { useParams } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import WorkCard from '@/components/WorkCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';

async function fetchWorks({ queryKey }: any) {
  const [_k, id, tag, featured, page, limit] = queryKey;
  const q = new URLSearchParams();
  if (tag) q.set('tag', tag);
  if (featured) q.set('featured', 'true');
  if (page) q.set('page', String(page));
  if (limit) q.set('limit', String(limit));
  const url = `/api/companies/${id}/works?${q.toString()}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch works');
  return res.json();
}

export default function CompanyWorks() {
  const { id } = useParams();
  const [tag, setTag] = useState('');
  const [featured, setFeatured] = useState(false);
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data, isLoading, error, refetch } = useQuery({ queryKey: ['works', id, tag || undefined, featured ? '1' : undefined, page, limit], queryFn: fetchWorks, enabled: !!id });

  return (
    <div className="container px-4 md:px-6 py-10">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-serif font-bold">Company Portfolio</h1>
          <p className="text-sm text-muted-foreground">Showcase of projects and works by this company.</p>
        </div>
        <div className="flex items-center gap-3">
          <Input placeholder="Filter by tag" value={tag} onChange={(e:any)=> setTag(e.target.value)} />
          <div className="flex items-center gap-2">
            <Checkbox checked={featured} onCheckedChange={(v:any)=> setFeatured(Boolean(v))} />
            <span className="text-sm">Featured</span>
          </div>
          <Button onClick={() => { setPage(1); refetch(); }}>Apply</Button>
        </div>
      </div>

      {isLoading ? (
        <div>Loading works...</div>
      ) : error ? (
        <div className="text-destructive">Failed to load works.</div>
      ) : (
        <div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Array.isArray(data) && data.map((w:any)=> (
              <WorkCard key={w.id} work={w} />
            ))}
          </div>

          <div className="flex items-center justify-between mt-6">
            <div>
              <Button size="sm" onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1}>Previous</Button>
              <Button size="sm" className="ml-2" onClick={() => setPage(p => p+1)}>Next</Button>
            </div>
            <div className="text-sm text-muted-foreground">Page {page}</div>
          </div>
        </div>
      )}
    </div>
  );
}
